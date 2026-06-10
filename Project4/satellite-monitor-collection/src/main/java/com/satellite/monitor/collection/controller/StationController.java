package com.satellite.monitor.collection.controller;

import com.satellite.monitor.collection.entity.Station;
import com.satellite.monitor.collection.service.StationService;
import com.satellite.monitor.common.result.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/station")
public class StationController {

    @Autowired
    private StationService stationService;

    @GetMapping("/list")
    public Result<List<Station>> list() {
        List<Station> stations = stationService.listAll();
        return Result.success(stations);
    }

    @GetMapping("/{id}")
    public Result<Station> getById(@PathVariable Long id) {
        Station station = stationService.getById(id);
        if (station == null || station.getDeleted() == 1) {
            return Result.fail("Station not found");
        }
        return Result.success(station);
    }

    @GetMapping("/code/{stationCode}")
    public Result<Station> getByCode(@PathVariable String stationCode) {
        Station station = stationService.getByCode(stationCode);
        if (station == null) {
            return Result.fail("Station not found");
        }
        return Result.success(station);
    }

    @PostMapping
    public Result<Station> add(@RequestBody Station station) {
        log.info("Add station: {}", station.getStationName());
        boolean success = stationService.addStation(station);
        if (success) {
            return Result.success(station);
        }
        return Result.fail("Failed to add station");
    }

    @PutMapping
    public Result<Station> update(@RequestBody Station station) {
        log.info("Update station: {}", station.getId());
        boolean success = stationService.updateStation(station);
        if (success) {
            return Result.success(station);
        }
        return Result.fail("Failed to update station");
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        log.info("Delete station: {}", id);
        boolean success = stationService.deleteStation(id);
        if (success) {
            return Result.success("Station deleted successfully");
        }
        return Result.fail("Failed to delete station");
    }
}
