package com.satellite.monitor.common.dto;

import lombok.Data;

import java.io.Serializable;

@Data
public class ResponseBean<T> implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer code;

    private String message;

    private T data;

    private Long timestamp;

    public ResponseBean() {
        this.timestamp = System.currentTimeMillis();
    }

    public ResponseBean(Integer code, String message, T data) {
        this.code = code;
        this.message = message;
        this.data = data;
        this.timestamp = System.currentTimeMillis();
    }

    public static <T> ResponseBean<T> success() {
        return new ResponseBean<>(200, "操作成功", null);
    }

    public static <T> ResponseBean<T> success(T data) {
        return new ResponseBean<>(200, "操作成功", data);
    }

    public static <T> ResponseBean<T> success(String message, T data) {
        return new ResponseBean<>(200, message, data);
    }

    public static <T> ResponseBean<T> error(String message) {
        return new ResponseBean<>(500, message, null);
    }

    public static <T> ResponseBean<T> error(Integer code, String message) {
        return new ResponseBean<>(code, message, null);
    }

    public static <T> ResponseBean<T> error(Integer code, String message, T data) {
        return new ResponseBean<>(code, message, data);
    }
}
