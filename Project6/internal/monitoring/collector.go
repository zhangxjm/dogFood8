package monitoring

import (
	"log"
	"sync"
	"time"
)

type MetricCollector struct {
	mu      sync.RWMutex
	metrics map[string][]MetricPoint
}

type MetricPoint struct {
	Timestamp time.Time
	Value     float64
}

var collector *MetricCollector

func Init() {
	collector = &MetricCollector{
		metrics: make(map[string][]MetricPoint),
	}
	log.Println("监控模块初始化完成")
}

func AddMetric(name string, value float64) {
	if collector == nil {
		return
	}
	collector.mu.Lock()
	defer collector.mu.Unlock()

	collector.metrics[name] = append(collector.metrics[name], MetricPoint{
		Timestamp: time.Now(),
		Value:     value,
	})

	if len(collector.metrics[name]) > 10000 {
		collector.metrics[name] = collector.metrics[name][len(collector.metrics[name])-10000:]
	}
}

func GetMetrics(name string) []MetricPoint {
	if collector == nil {
		return nil
	}
	collector.mu.RLock()
	defer collector.mu.RUnlock()
	return collector.metrics[name]
}

func GetAllMetrics() map[string][]MetricPoint {
	if collector == nil {
		return nil
	}
	collector.mu.RLock()
	defer collector.mu.RUnlock()
	result := make(map[string][]MetricPoint)
	for k, v := range collector.metrics {
		result[k] = v
	}
	return result
}
