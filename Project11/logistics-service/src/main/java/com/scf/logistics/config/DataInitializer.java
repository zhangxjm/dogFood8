package com.scf.logistics.config;

import com.scf.logistics.entity.CargoConfirmation;
import com.scf.logistics.entity.LogisticsTrack;
import com.scf.logistics.entity.Shipment;
import com.scf.logistics.repository.CargoConfirmationRepository;
import com.scf.logistics.repository.LogisticsTrackRepository;
import com.scf.logistics.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private ShipmentRepository shipmentRepository;

    @Autowired
    private CargoConfirmationRepository cargoConfirmationRepository;

    @Autowired
    private LogisticsTrackRepository logisticsTrackRepository;

    @Override
    public void run(String... args) {
        if (shipmentRepository.count() > 0) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        Shipment s1 = new Shipment();
        s1.setShipmentNo("SHP20240101000001");
        s1.setOrderId(1L);
        s1.setLogisticsId(5L);
        s1.setSenderName("张伟");
        s1.setReceiverName("李明");
        s1.setOriginAddress("北京市朝阳区建国路88号");
        s1.setDestAddress("上海市浦东新区陆家嘴路100号");
        s1.setStatus("DELIVERED");
        s1.setShipTime(now.minusDays(5));
        s1.setDeliverTime(now.minusDays(2));
        s1.setCreateTime(now.minusDays(5));
        s1.setUpdateTime(now.minusDays(2));
        shipmentRepository.save(s1);

        Shipment s2 = new Shipment();
        s2.setShipmentNo("SHP20240102000002");
        s2.setOrderId(2L);
        s2.setLogisticsId(5L);
        s2.setSenderName("王芳");
        s2.setReceiverName("刘洋");
        s2.setOriginAddress("广州市天河区天河路200号");
        s2.setDestAddress("深圳市南山区科技路50号");
        s2.setStatus("IN_TRANSIT");
        s2.setShipTime(now.minusDays(1));
        s2.setCreateTime(now.minusDays(1));
        s2.setUpdateTime(now.minusDays(1));
        shipmentRepository.save(s2);

        Shipment s3 = new Shipment();
        s3.setShipmentNo("SHP20240103000003");
        s3.setOrderId(3L);
        s3.setLogisticsId(5L);
        s3.setSenderName("陈静");
        s3.setReceiverName("赵磊");
        s3.setOriginAddress("成都市武侯区人民路30号");
        s3.setDestAddress("重庆市渝中区解放碑路60号");
        s3.setStatus("PENDING");
        s3.setCreateTime(now);
        s3.setUpdateTime(now);
        shipmentRepository.save(s3);

        CargoConfirmation c1 = new CargoConfirmation();
        c1.setConfirmationNo("CFM20240101000001");
        c1.setShipmentId(1L);
        c1.setOrderId(1L);
        c1.setCargoName("电子元器件");
        c1.setCargoQuantity(500);
        c1.setCargoValue(new BigDecimal("150000.00"));
        c1.setConfirmationStatus("CONFIRMED");
        c1.setConfirmerName("李明");
        c1.setConfirmTime(now.minusDays(2));
        c1.setCreateTime(now.minusDays(5));
        c1.setUpdateTime(now.minusDays(2));
        cargoConfirmationRepository.save(c1);

        CargoConfirmation c2 = new CargoConfirmation();
        c2.setConfirmationNo("CFM20240102000002");
        c2.setShipmentId(2L);
        c2.setOrderId(2L);
        c2.setCargoName("机械配件");
        c2.setCargoQuantity(200);
        c2.setCargoValue(new BigDecimal("80000.00"));
        c2.setConfirmationStatus("PENDING");
        c2.setCreateTime(now.minusDays(1));
        c2.setUpdateTime(now.minusDays(1));
        cargoConfirmationRepository.save(c2);

        LogisticsTrack t1 = new LogisticsTrack();
        t1.setShipmentId(1L);
        t1.setLocation("北京市朝阳区物流中心");
        t1.setDescription("已揽收");
        t1.setTrackTime(now.minusDays(5));
        t1.setCreateTime(now.minusDays(5));
        logisticsTrackRepository.save(t1);

        LogisticsTrack t2 = new LogisticsTrack();
        t2.setShipmentId(1L);
        t2.setLocation("天津转运中心");
        t2.setDescription("运输中");
        t2.setTrackTime(now.minusDays(4));
        t2.setCreateTime(now.minusDays(4));
        logisticsTrackRepository.save(t2);

        LogisticsTrack t3 = new LogisticsTrack();
        t3.setShipmentId(1L);
        t3.setLocation("上海浦东配送站");
        t3.setDescription("派送中");
        t3.setTrackTime(now.minusDays(3));
        t3.setCreateTime(now.minusDays(3));
        logisticsTrackRepository.save(t3);

        LogisticsTrack t4 = new LogisticsTrack();
        t4.setShipmentId(1L);
        t4.setLocation("上海市浦东新区陆家嘴路100号");
        t4.setDescription("已签收");
        t4.setTrackTime(now.minusDays(2));
        t4.setCreateTime(now.minusDays(2));
        logisticsTrackRepository.save(t4);

        LogisticsTrack t5 = new LogisticsTrack();
        t5.setShipmentId(2L);
        t5.setLocation("广州市天河区物流中心");
        t5.setDescription("已揽收");
        t5.setTrackTime(now.minusDays(1));
        t5.setCreateTime(now.minusDays(1));
        logisticsTrackRepository.save(t5);

        LogisticsTrack t6 = new LogisticsTrack();
        t6.setShipmentId(2L);
        t6.setLocation("深圳转运中心");
        t6.setDescription("运输中");
        t6.setTrackTime(now.minusHours(6));
        t6.setCreateTime(now.minusHours(6));
        logisticsTrackRepository.save(t6);
    }
}
