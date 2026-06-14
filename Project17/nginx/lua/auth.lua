-- Nginx Lua Auth Gateway
-- Token validation + rate limiting + device check + audit logging
-- Runs at access phase before proxying to Go backend

local ngx = ngx
local cjson = require "cjson.safe"
local resty_hmac = nil
local pcall = pcall
pcall(function() resty_hmac = require "resty.hmac" end)

-- ============ Configuration ============
local AUTH_CACHE_TTL = 120
local RATE_LIMIT_WINDOW = 60
local RATE_LIMIT_ANON_MAX = 30
local RATE_LIMIT_AUTH_MAX = 600
local RATE_LIMIT_UPLOAD_MAX = 30

local auth_cache = ngx.shared.relic_auth_cache
local rate_cache = ngx.shared.relic_rate_limit
local device_cache = ngx.shared.relic_device_cache

local PUBLIC_PATHS = {
    ["/api/health"] = true,
    ["/api/auth/login"] = true,
    ["/api/auth/refresh"] = true,
    ["/api/auth/public-key"] = true,
    ["/api/auth/register"] = true,
}

local READ_METHODS = { GET = true, HEAD = true, OPTIONS = true }

-- ============ Utilities ============
local function now_ts() return ngx.time() end
local function resp_json(status, code, msg, data)
    ngx.status = status
    ngx.header["Content-Type"] = "application/json; charset=utf-8"
    ngx.header["Cache-Control"] = "no-cache"
    local body = { code = code, message = msg }
    if data then body.data = data end
    local s, err = cjson.encode(body)
    ngx.say(s or '{"code":'..code..',"message":"Internal encode error"}')
    ngx.exit(status)
end

local function split_token(h)
    if not h or #h < 8 then return nil end
    if h:sub(1, 7):lower() == "bearer " then return h:sub(8) end
    return h
end

-- ============ Rate Limiting ============
local function rate_check(key, max)
    local t0 = now_ts()
    local wkey = key .. ":" .. (t0 - (t0 % RATE_LIMIT_WINDOW))
    local ok, err = rate_cache:incr(wkey, 1, 0, RATE_LIMIT_WINDOW + 5)
    local cur = ok or 0
    ngx.var.http_x_rate_limit_remaining = tostring(math.max(0, max - cur))
    ngx.var.http_x_rate_limit_reset = tostring(RATE_LIMIT_WINDOW - (t0 % RATE_LIMIT_WINDOW))
    ngx.var.http_x_rate_limit_limit = tostring(max)
    if cur > max then
        resp_json(429, 429, "请求频率过高，请稍后再试。Rate limit exceeded after " .. max .. " requests.")
    end
    return true
end

-- ============ JWT Parse & Verify (HS256) ============
local b64 = require "ngx.base64"

local function hmac_sha256(key, msg)
    if resty_hmac then
        local h = resty_hmac:new(key, resty_hmac.ALGOS.SHA256)
        if not h then return nil end
        h:update(msg)
        return h:final()
    end
    local resty_sha256 = nil
    pcall(function() resty_sha256 = require "resty.sha256" end)
    if resty_sha256 then
        -- fallback (blocksize 64 standard HMAC)
        local k = #key > 64 and (function() local s = resty_sha256:new(); s:update(key); return s:final() end)() or key
        k = k .. string.rep("\0", 64 - #k)
        local o_pad = {} local i_pad = {}
        for i = 1, 64 do
            local b = k:byte(i)
            o_pad[i] = string.char(bxor(b, 0x5c))
            i_pad[i] = string.char(bxor(b, 0x36))
        end
        local i_msg = table.concat(i_pad) .. msg
        local s1 = resty_sha256:new(); s1:update(i_msg)
        local inner = s1:final()
        local o_msg = table.concat(o_pad) .. inner
        local s2 = resty_sha256:new(); s2:update(o_msg)
        return s2:final()
    end
    return nil
end

local function b64url_decode(s)
    s = s:gsub("-", "+"):gsub("_", "/")
    local pad = #s % 4
    if pad > 0 then s = s .. string.rep("=", 4 - pad) end
    return b64.decode_base64(s)
end

local function parse_jwt(token)
    local d1, d2, d3 = token:match("^([^%.]+)%.([^%.]+)%.([^%.]+)$")
    if not d1 or not d2 or not d3 then return nil, "malformed" end
    local header = b64url_decode(d1)
    local payload = b64url_decode(d2)
    local sig = b64url_decode(d3)
    if not header or not payload or not sig then return nil, "b64" end
    local h = cjson.decode(header)
    local p = cjson.decode(payload)
    if not h or not p then return nil, "json" end
    local signing_input = d1 .. "." .. d2
    local expected = hmac_sha256("relic-twin-jwt-secret-key-museum-2024-v1-high-security", signing_input)
    if not expected then return p, "no_verify" end
    if expected ~= sig then return nil, "bad_sig" end
    return p, nil
end

-- ============ Main Auth Flow ============
local path = ngx.var.uri or ""
local method = ngx.req.get_method() or "GET"

-- 1. Preflight CORS
if method == "OPTIONS" then
    ngx.status = 204
    ngx.header["Access-Control-Allow-Origin"] = "*"
    ngx.header["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
    ngx.header["Access-Control-Allow-Headers"] = "Authorization, Content-Type, X-Device-Mode, X-Requested-With"
    ngx.header["Access-Control-Max-Age"] = "86400"
    ngx.exit(204)
end

-- 2. Public paths: no auth, low rate limit
if PUBLIC_PATHS[path] then
    local ip = ngx.var.remote_addr or "unknown"
    rate_check("pub:" .. ip, RATE_LIMIT_ANON_MAX)
    return
end

-- 3. Get token from multiple sources
local token_header = ngx.var.http_authorization or ""
local token_qp = ngx.var.arg_token or ""
local token_cookie = ngx.var.cookie_relic_auth or ""
local raw_token = split_token(token_header) or token_qp or token_cookie

if not raw_token or raw_token == "" then
    resp_json(401, 401, "未登录或登录已过期，请重新登录。No authentication token provided.")
end

-- 4. Check local in-memory cache (fast path)
local cache_key = "t:" .. raw_token
local cached_json = auth_cache:get(cache_key)
local claims = nil

if cached_json and cached_json ~= "" then
    local c, e = cjson.decode(cached_json)
    if c and type(c) == "table" then claims = c end
end

if not claims then
    local p, err = parse_jwt(raw_token)
    if err == "bad_sig" then
        resp_json(401, 401, "登录令牌无效，请重新登录。Token signature verification failed.")
    end
    if not p then
        resp_json(401, 401, "登录令牌格式错误，请重新登录。Invalid token format.")
    end
    claims = p
    local ok, err = auth_cache:set(cache_key, cjson.encode(claims), AUTH_CACHE_TTL)
end

-- 5. Expiration check (exp in seconds)
if claims.exp and tonumber(claims.exp) and tonumber(claims.exp) < now_ts() then
    auth_cache:delete(cache_key)
    resp_json(401, 401, "登录已过期，请刷新令牌或重新登录。Token has expired.")
end

-- 6. Account status check
if claims.status and claims.status ~= "active" and claims.status ~= 1 then
    resp_json(403, 403, "账号已被停用，请联系管理员。Account is disabled.")
end

-- 7. Role ban check
if claims.role == "banned" then
    resp_json(403, 403, "账号已被封禁。Account is banned.")
end

-- 8. Authenticated rate limit
rate_check("u:" .. (claims.sub or claims.id or claims.user_id or "u") .. ":" .. method, RATE_LIMIT_AUTH_MAX)

-- 9. Upload endpoint stricter rate
if path:find("/upload/", 1, true) == 1 or path:find("/api/upload/", 1, true) == 1 then
    rate_check("up:" .. (claims.sub or "u"), RATE_LIMIT_UPLOAD_MAX)
end

-- 10. Device audit logging (sample)
local device_mode = ngx.var.device_mode or "desktop"
if claims.sub then
    local dkey = "d:" .. claims.sub
    local info = device_cache:get(dkey) or "{}"
    local t, e = cjson.decode(info)
    if not t then t = {} end
    t[device_mode] = (t[device_mode] or 0) + 1
    t.last_seen = now_ts()
    t.last_ip = ngx.var.remote_addr
    t.last_ua = ngx.var.http_user_agent
    device_cache:set(dkey, cjson.encode(t), 3600)
end

-- 11. Inject auth headers to backend
ngx.req.set_header("X-User-Id", tostring(claims.sub or claims.id or claims.user_id or 0))
ngx.req.set_header("X-User-Role", claims.role or "viewer")
ngx.req.set_header("X-User-Name", claims.username or claims.name or "")
ngx.req.set_header("X-Auth-Source", "nginx-lua")

return
