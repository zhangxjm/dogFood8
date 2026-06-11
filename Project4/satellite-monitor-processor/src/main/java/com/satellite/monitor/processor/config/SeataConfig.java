package com.satellite.monitor.processor.config;

import io.seata.spring.annotation.datasource.EnableAutoDataSourceProxy;
import org.springframework.context.annotation.Configuration;

//@Configuration
@EnableAutoDataSourceProxy(dataSourceProxyMode = "AT")
public class SeataConfig {
}
