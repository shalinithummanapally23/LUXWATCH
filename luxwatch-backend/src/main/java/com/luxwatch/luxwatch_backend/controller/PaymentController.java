package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.PaymentRequest;
import com.luxwatch.luxwatch_backend.dto.PaymentResponse;
import com.luxwatch.luxwatch_backend.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.luxwatch.luxwatch_backend.entity.PaymentMethod;
import com.luxwatch.luxwatch_backend.entity.PaymentStatus;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/pay")
    public ResponseEntity<PaymentResponse> makePayment(
            @RequestBody PaymentRequest request) {

        return ResponseEntity.ok(
                paymentService.makePayment(request)
        );
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<PaymentResponse> getPayment(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                paymentService.getPayment(orderId)
        );
    }

    @GetMapping("/status/{paymentId}")
    public ResponseEntity<String> getPaymentStatus(
            @PathVariable Long paymentId) {

        return ResponseEntity.ok(
                paymentService.getPaymentStatus(paymentId)
        );
    }

    @PatchMapping("/refund/{paymentId}")
    public ResponseEntity<PaymentResponse> refundPayment(
            @PathVariable Long paymentId) {

        return ResponseEntity.ok(
                paymentService.refundPayment(paymentId)
        );
    }

    @GetMapping("/admin")
    public ResponseEntity<List<PaymentResponse>> getAllPayments() {

        return ResponseEntity.ok(
                paymentService.getAllPayments()
        );
    }
}