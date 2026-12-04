package com.luxwatch.luxwatch_backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({
            "/",
            "/home",
            "/men",
            "/women",
            "/catalog",
            "/product/{id}",
            "/cart",
            "/orders",
            "/auth",
            "/login",
            "/register",
            "/profile",
            "/vendor",
            "/admin"
    })
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
