package com.scf.logistics.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "t_logistics_track")
public class LogisticsTrack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long shipmentId;

    private String location;

    private String description;

    private LocalDateTime trackTime;

    private LocalDateTime createTime;
}
