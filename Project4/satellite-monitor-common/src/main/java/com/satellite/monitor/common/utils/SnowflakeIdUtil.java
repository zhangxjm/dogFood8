package com.satellite.monitor.common.utils;

import cn.hutool.core.lang.Snowflake;
import cn.hutool.core.util.IdUtil;

public class SnowflakeIdUtil {

    private static final long WORKER_ID = 1L;

    private static final long DATA_CENTER_ID = 1L;

    private static final Snowflake SNOWFLAKE = IdUtil.getSnowflake(WORKER_ID, DATA_CENTER_ID);

    private SnowflakeIdUtil() {
    }

    public static Long nextId() {
        return SNOWFLAKE.nextId();
    }

    public static String nextIdStr() {
        return SNOWFLAKE.nextIdStr();
    }

    public static Long[] nextIds(int count) {
        if (count <= 0) {
            return new Long[0];
        }
        Long[] ids = new Long[count];
        for (int i = 0; i < count; i++) {
            ids[i] = SNOWFLAKE.nextId();
        }
        return ids;
    }
}
