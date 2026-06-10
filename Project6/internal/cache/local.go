package cache

import (
	"encoding/json"
	"log"
	"os"
	"path/filepath"
	"sync"
	"time"
)

type LocalCache struct {
	mu       sync.RWMutex
	data     map[string]CacheItem
	cacheDir string
}

type CacheItem struct {
	Key       string      `json:"key"`
	Value     interface{} `json:"value"`
	ExpiresAt time.Time   `json:"expires_at"`
	CreatedAt time.Time   `json:"created_at"`
}

var localCache *LocalCache

func InitLocalCache() {
	cacheDir := "./data/cache"
	os.MkdirAll(cacheDir, 0755)

	localCache = &LocalCache{
		data:     make(map[string]CacheItem),
		cacheDir: cacheDir,
	}

	localCache.loadFromDisk()
	go localCache.cleanupLoop()

	log.Println("本地缓存模块初始化完成")
}

func (c *LocalCache) loadFromDisk() {
	files, err := filepath.Glob(filepath.Join(c.cacheDir, "*.json"))
	if err != nil {
		return
	}
	for _, f := range files {
		data, err := os.ReadFile(f)
		if err != nil {
			continue
		}
		var item CacheItem
		if err := json.Unmarshal(data, &item); err != nil {
			continue
		}
		if item.ExpiresAt.After(time.Now()) {
			c.data[item.Key] = item
		}
	}
}

func (c *LocalCache) cleanupLoop() {
	ticker := time.NewTicker(5 * time.Minute)
	defer ticker.Stop()
	for range ticker.C {
		c.cleanup()
	}
}

func (c *LocalCache) cleanup() {
	c.mu.Lock()
	defer c.mu.Unlock()

	now := time.Now()
	for k, v := range c.data {
		if v.ExpiresAt.Before(now) {
			delete(c.data, k)
			os.Remove(filepath.Join(c.cacheDir, k+".json"))
		}
	}
}

func Set(key string, value interface{}, ttl time.Duration) {
	if localCache == nil {
		return
	}

	localCache.mu.Lock()
	defer localCache.mu.Unlock()

	item := CacheItem{
		Key:       key,
		Value:     value,
		ExpiresAt: time.Now().Add(ttl),
		CreatedAt: time.Now(),
	}

	localCache.data[key] = item

	data, _ := json.Marshal(item)
	os.WriteFile(filepath.Join(localCache.cacheDir, key+".json"), data, 0644)
}

func Get(key string) (interface{}, bool) {
	if localCache == nil {
		return nil, false
	}

	localCache.mu.RLock()
	defer localCache.mu.RUnlock()

	item, ok := localCache.data[key]
	if !ok {
		return nil, false
	}
	if item.ExpiresAt.Before(time.Now()) {
		return nil, false
	}
	return item.Value, true
}

func Delete(key string) {
	if localCache == nil {
		return
	}

	localCache.mu.Lock()
	defer localCache.mu.Unlock()

	delete(localCache.data, key)
	os.Remove(filepath.Join(localCache.cacheDir, key+".json"))
}
