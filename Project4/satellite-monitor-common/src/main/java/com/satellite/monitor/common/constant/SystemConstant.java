package com.satellite.monitor.common.constant;

public class SystemConstant {

    private SystemConstant() {
    }

    public static final String ROCKETMQ_TOPIC_TELEMETRY = "satellite_telemetry_topic";

    public static final String ROCKETMQ_TOPIC_ATTITUDE = "satellite_attitude_topic";

    public static final String ROCKETMQ_TOPIC_ORBIT = "satellite_orbit_topic";

    public static final String ROCKETMQ_TOPIC_PAYLOAD = "satellite_payload_topic";

    public static final String ROCKETMQ_TOPIC_FAULT_ALERT = "satellite_fault_alert_topic";

    public static final String ROCKETMQ_TOPIC_FAULT_DIAGNOSIS = "satellite_fault_diagnosis_topic";

    public static final String ROCKETMQ_TOPIC_COMMAND = "satellite_command_topic";

    public static final String ROCKETMQ_TOPIC_COMMAND_RESULT = "satellite_command_result_topic";

    public static final String ROCKETMQ_CONSUMER_GROUP_TELEMETRY = "telemetry_consumer_group";

    public static final String ROCKETMQ_CONSUMER_GROUP_FAULT = "fault_consumer_group";

    public static final String ROCKETMQ_CONSUMER_GROUP_COMMAND = "command_consumer_group";

    public static final String SATELLITE_STATUS_NORMAL = "NORMAL";

    public static final String SATELLITE_STATUS_ABNORMAL = "ABNORMAL";

    public static final String SATELLITE_STATUS_OFFLINE = "OFFLINE";

    public static final String FAULT_STATUS_PENDING = "PENDING";

    public static final String FAULT_STATUS_PROCESSING = "PROCESSING";

    public static final String FAULT_STATUS_RESOLVED = "RESOLVED";

    public static final String FAULT_STATUS_IGNORED = "IGNORED";

    public static final String COMMAND_PRIORITY_HIGH = "HIGH";

    public static final String COMMAND_PRIORITY_MEDIUM = "MEDIUM";

    public static final String COMMAND_PRIORITY_LOW = "LOW";

    public static final String DEFAULT_DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm:ss";

    public static final String DEFAULT_DATE_FORMAT = "yyyy-MM-dd";

    public static final String DEFAULT_TIME_FORMAT = "HH:mm:ss";

    public static final Integer PAGE_SIZE_DEFAULT = 10;

    public static final Integer PAGE_SIZE_MAX = 100;

    public static final String DATA_FORMAT_HEX = "HEX";

    public static final String DATA_FORMAT_JSON = "JSON";

    public static final String DATA_FORMAT_BINARY = "BINARY";
}
