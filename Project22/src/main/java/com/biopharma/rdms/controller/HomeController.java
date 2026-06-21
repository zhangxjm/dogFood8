package com.biopharma.rdms.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    @GetMapping("/")
    public String index() {
        return "index";
    }

    @GetMapping("/dashboard")
    public String dashboard() {
        return "dashboard";
    }

    @GetMapping("/drug")
    public String drug() {
        return "drug";
    }

    @GetMapping("/experiment")
    public String experiment() {
        return "experiment";
    }

    @GetMapping("/experiment/data")
    public String experimentData() {
        return "experiment_data";
    }

    @GetMapping("/reagent")
    public String reagent() {
        return "reagent";
    }

    @GetMapping("/clinical")
    public String clinical() {
        return "clinical";
    }

    @GetMapping("/workflow")
    public String workflow() {
        return "workflow";
    }

    @GetMapping("/gantt")
    public String gantt() {
        return "gantt";
    }

    @GetMapping("/trace")
    public String trace() {
        return "trace";
    }

    @GetMapping("/team")
    public String team() {
        return "team";
    }

    @GetMapping("/user")
    public String user() {
        return "user";
    }
}
