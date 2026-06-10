package com.satellite.monitor.collection.queue;

import com.satellite.monitor.collection.entity.TelemetryRawData;
import com.satellite.monitor.collection.mapper.TelemetryRawDataMapper;
import com.satellite.monitor.collection.producer.TelemetryMqProducer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
public class TelemetryDataQueue {

    @Value("${telemetry.batch.size:1000}")
    private int batchSize;

    @Value("${telemetry.batch.flush-interval:100}")
    private long flushInterval;

    @Value("${telemetry.queue.capacity:100000}")
    private int queueCapacity;

    private BlockingQueue<TelemetryRawData> dataQueue;

    private final ExecutorService executorService = Executors.newSingleThreadExecutor();

    private volatile boolean running = true;

    @Autowired
    private TelemetryRawDataMapper telemetryRawDataMapper;

    @Autowired
    private TelemetryMqProducer telemetryMqProducer;

    @PostConstruct
    public void init() {
        dataQueue = new ArrayBlockingQueue<>(queueCapacity);
        startBatchConsumer();
        log.info("TelemetryDataQueue initialized, batchSize: {}, flushInterval: {}, capacity: {}", batchSize, flushInterval, queueCapacity);
    }

    @PreDestroy
    public void destroy() {
        running = false;
        executorService.shutdown();
        try {
            if (!executorService.awaitTermination(5, TimeUnit.SECONDS)) {
                executorService.shutdownNow();
            }
        } catch (InterruptedException e) {
            executorService.shutdownNow();
        }
        flushRemaining();
        log.info("TelemetryDataQueue destroyed");
    }

    public boolean offer(TelemetryRawData data) {
        return dataQueue.offer(data);
    }

    public boolean offerBatch(List<TelemetryRawData> dataList) {
        return dataQueue.addAll(dataList);
    }

    private void startBatchConsumer() {
        executorService.submit(() -> {
            List<TelemetryRawData> batchList = new ArrayList<>(batchSize);
            long lastFlushTime = System.currentTimeMillis();

            while (running) {
                try {
                    TelemetryRawData data = dataQueue.poll(10, TimeUnit.MILLISECONDS);
                    if (data != null) {
                        batchList.add(data);
                    }

                    long currentTime = System.currentTimeMillis();
                    if (batchList.size() >= batchSize || (currentTime - lastFlushTime) >= flushInterval) {
                        if (!batchList.isEmpty()) {
                            flushBatch(batchList);
                            batchList = new ArrayList<>(batchSize);
                            lastFlushTime = currentTime;
                        }
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                } catch (Exception e) {
                    log.error("Batch consumer error", e);
                }
            }

            if (!batchList.isEmpty()) {
                flushBatch(batchList);
            }
        });
    }

    private void flushBatch(List<TelemetryRawData> batchList) {
        try {
            int size = batchList.size();
            telemetryRawDataMapper.batchInsert(batchList);
            telemetryMqProducer.sendRawDataBatch(batchList);
            log.debug("Flush batch success, size: {}", size);
        } catch (Exception e) {
            log.error("Flush batch failed, size: {}", batchList.size(), e);
        }
    }

    private void flushRemaining() {
        List<TelemetryRawData> remaining = new ArrayList<>();
        dataQueue.drainTo(remaining);
        if (!remaining.isEmpty()) {
            flushBatch(remaining);
            log.info("Flush remaining data, size: {}", remaining.size());
        }
    }
}
