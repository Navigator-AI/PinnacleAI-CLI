#include "OrderManager.h"
#include <iostream>
#include <iomanip>

bool OrderManager::placeOrder(const std::string& dishName) {
    const Dish* dish = menu.getDish(dishName);
    if (!dish) {
        std::cerr << "Error: Dish " << dishName << " does not exist.\n";
        return false;
    }

    // Check if enough ingredients exist
    for (const auto& ingredient : dish->recipe) {
        if (!inventory.checkStock(ingredient.first, ingredient.second)) {
            std::cerr << "Error: Not enough " << ingredient.first << " to make " << dishName << ".\n";
            return false; // Order failed
        }
    }

    // Deduct ingredients
    for (const auto& ingredient : dish->recipe) {
        inventory.useIngredient(ingredient.first, ingredient.second);
    }

    totalRevenue += dish->price;
    orderHistory.push_back(dishName);
    std::cout << "Order placed successfully! Enjoy your " << dishName << ".\n";
    return true;
}

double OrderManager::getTotalRevenue() const {
    return totalRevenue;
}

void OrderManager::printSalesReport() const {
    std::cout << "\n--- Sales Report ---\n";
    std::cout << "Total Orders: " << orderHistory.size() << std::endl;
    std::cout << "Total Revenue: $" << std::fixed << std::setprecision(2) << totalRevenue << std::endl;
    std::cout << "Order History:\n";
    if (orderHistory.empty()) {
        std::cout << "  (No orders placed yet)\n";
    } else {
        for (const auto& order : orderHistory) {
            std::cout << "  - " << order << std::endl;
        }
    }
    std::cout << "--------------------\n";
}
