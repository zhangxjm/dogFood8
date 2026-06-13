package nats

import (
	"encoding/json"
	"fmt"
	"log"
	"sync"
	"time"

	"digital-twin/internal/model"

	"github.com/nats-io/nats.go"
)

type Client struct {
	conn *nats.Conn
	mu   sync.Mutex
	subs []*nats.Subscription
}

func NewClient(url string) (*Client, error) {
	opts := []nats.Option{
		nats.ReconnectWait(2 * time.Second),
		nats.MaxReconnects(60),
		nats.Timeout(5 * time.Second),
		nats.DisconnectErrHandler(func(nc *nats.Conn, err error) {
			log.Printf("[NATS] disconnected: %v", err)
		}),
		nats.ReconnectHandler(func(nc *nats.Conn) {
			log.Printf("[NATS] reconnected to %s", nc.ConnectedUrl())
		}),
	}

	nc, err := nats.Connect(url, opts...)
	if err != nil {
		return nil, fmt.Errorf("NATS connection failed: %w", err)
	}

	log.Printf("[NATS] connected to %s", nc.ConnectedUrl())
	return &Client{conn: nc}, nil
}

func (c *Client) Publish(subject string, data interface{}) error {
	jsonData, err := json.Marshal(data)
	if err != nil {
		return fmt.Errorf("marshal error: %w", err)
	}
	return c.conn.Publish(subject, jsonData)
}

func (c *Client) Subscribe(subject string, handler func(data []byte)) error {
	sub, err := c.conn.Subscribe(subject, func(msg *nats.Msg) {
		handler(msg.Data)
	})
	if err != nil {
		return fmt.Errorf("subscribe error: %w", err)
	}
	c.mu.Lock()
	c.subs = append(c.subs, sub)
	c.mu.Unlock()
	return nil
}

func (c *Client) Request(subject string, data interface{}, timeout time.Duration) (*nats.Msg, error) {
	jsonData, err := json.Marshal(data)
	if err != nil {
		return nil, fmt.Errorf("marshal error: %w", err)
	}
	return c.conn.Request(subject, jsonData, timeout)
}

func (c *Client) PublishParameter(param *model.MachineParameter) error {
	return c.Publish("machine.parameters", param)
}

func (c *Client) PublishToolWear(wear *model.ToolWear) error {
	return c.Publish("machine.tool_wear", wear)
}

func (c *Client) PublishPrecision(precision *model.MachiningPrecision) error {
	return c.Publish("machine.precision", precision)
}

func (c *Client) PublishTwinState(state *model.DigitalTwinState) error {
	return c.Publish("machine.twin_update", state)
}

func (c *Client) PublishAlert(alert *model.Alert) error {
	return c.Publish("machine.alert", alert)
}

func (c *Client) SubscribeParameters(handler func(*model.MachineParameter)) error {
	return c.Subscribe("machine.parameters", func(data []byte) {
		var param model.MachineParameter
		if err := json.Unmarshal(data, &param); err == nil {
			handler(&param)
		}
	})
}

func (c *Client) SubscribeToolWear(handler func(*model.ToolWear)) error {
	return c.Subscribe("machine.tool_wear", func(data []byte) {
		var wear model.ToolWear
		if err := json.Unmarshal(data, &wear); err == nil {
			handler(&wear)
		}
	})
}

func (c *Client) SubscribePrecision(handler func(*model.MachiningPrecision)) error {
	return c.Subscribe("machine.precision", func(data []byte) {
		var prec model.MachiningPrecision
		if err := json.Unmarshal(data, &prec); err == nil {
			handler(&prec)
		}
	})
}

func (c *Client) SubscribeTwinState(handler func(*model.DigitalTwinState)) error {
	return c.Subscribe("machine.twin_update", func(data []byte) {
		var state model.DigitalTwinState
		if err := json.Unmarshal(data, &state); err == nil {
			handler(&state)
		}
	})
}

func (c *Client) SubscribeAlerts(handler func(*model.Alert)) error {
	return c.Subscribe("machine.alert", func(data []byte) {
		var alert model.Alert
		if err := json.Unmarshal(data, &alert); err == nil {
			handler(&alert)
		}
	})
}

func (c *Client) Close() {
	c.mu.Lock()
	for _, sub := range c.subs {
		sub.Unsubscribe()
	}
	c.mu.Unlock()
	c.conn.Close()
}

func (c *Client) IsConnected() bool {
	return c.conn != nil && c.conn.Status() == nats.CONNECTED
}
