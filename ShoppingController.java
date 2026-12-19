package com.example.shopping;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ShoppingController {
    private final JdbcTemplate jdbc;

    public ShoppingController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GetMapping("/products")
    public List<Map<String, Object>> products() {
        return jdbc.queryForList(
            "SELECT id, name, description, price, image_url AS imageUrl FROM products ORDER BY id"
        );
    }

    @PostMapping("/orders")
    public Map<String, Object> placeOrder(@RequestBody OrderRequest request) {
        if (request.customerName() == null || request.customerName().isBlank()
                || request.quantity() < 1 || request.quantity() > 20) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a customer name and quantity from 1 to 20.");
        }

        List<Map<String, Object>> matches = jdbc.queryForList(
            "SELECT id, price FROM products WHERE id = ?", request.productId()
        );
        if (matches.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found.");
        }

        BigDecimal price = (BigDecimal) matches.get(0).get("price");
        BigDecimal total = price.multiply(BigDecimal.valueOf(request.quantity()));

        jdbc.update(
            "INSERT INTO orders (customer_name, product_id, quantity, total_amount) VALUES (?, ?, ?, ?)",
            request.customerName().trim(), request.productId(), request.quantity(), total
        );

        Long orderId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
        return Map.of("message", "Order placed successfully", "orderId", orderId, "totalAmount", total);
    }

    public record OrderRequest(String customerName, long productId, int quantity) {}
}
