// Kitchen Management System - Inventory Implementation
#include "Inventory.h"
#include <iostream>
#include <iomanip>
#include <fstream>
#include <sstream>

void Inventory::addIngredient(const std::string& name, int quantity, const std::string& unit, int threshold) {
    if (stock.find(name) != stock.end()) {
        stock[name].quantity += quantity;
        // Update unit if provided and different (simplification: assume last unit is correct or consistent)
        if (!unit.empty()) {
             stock[name].unit = unit;
        }
        // Update threshold if explicitly provided (logic could be debated, but let's update it)
        stock[name].threshold = threshold;
    } else {
        stock[name] = Ingredient(name, quantity, unit, threshold);
    }
    std::cout << "Added " << quantity << " " << unit << " of " << name << " to inventory (Threshold: " << threshold << ").\n";
}

bool Inventory::checkStock(const std::string& name, int quantity) const {
    auto it = stock.find(name);
    if (it != stock.end()) {
        return it->second.quantity >= quantity;
    }
    return false;
}

void Inventory::useIngredient(const std::string& name, int quantity) {
    if (checkStock(name, quantity)) {
        stock[name].quantity -= quantity;
    } else {
        std::cerr << "Error: Not enough " << name << " in stock." << std::endl;
    }
}

void Inventory::printInventory() const {
    std::cout << "\n--- Current Inventory ---\n";
    std::cout << std::left << std::setw(20) << "Ingredient" << std::setw(10) << "Quantity" << std::setw(10) << "Unit" << "Threshold" << std::endl;
    std::cout << "--------------------------------------------------\n";
    for (const auto& pair : stock) {
        std::cout << std::left << std::setw(20) << pair.first 
                  << std::setw(10) << pair.second.quantity 
                  << std::setw(10) << pair.second.unit 
                  << pair.second.threshold << std::endl;
    }
    std::cout << "--------------------------------------------------\n";
    std::cout << "Vessel Count: " << vessel_count << std::endl;
}

void Inventory::printLowStockAlerts() const {
    std::cout << "\n--- Low Stock Alerts ---\n";
    bool alert = false;
    for (const auto& pair : stock) {
        if (pair.second.quantity <= pair.second.threshold) {
            std::cout << "[ALERT] " << pair.first << " is low! Quantity: " << pair.second.quantity 
                      << " (Threshold: " << pair.second.threshold << ")\n";
            alert = true;
        }
    }
    if (!alert) {
        std::cout << "All stock levels are healthy.\n";
    }
    std::cout << "------------------------\n";
}

bool Inventory::hasIngredient(const std::string& name) const {
    return stock.find(name) != stock.end();
}

void Inventory::saveToFile(const std::string& filename) const {
    std::ofstream file(filename);
    if (!file.is_open()) {
        std::cerr << "Error: Could not open file " << filename << " for writing.\n";
        return;
    }

    for (const auto& pair : stock) {
        file << pair.first << "," << pair.second.quantity << "," << pair.second.unit << "," << pair.second.threshold << "\n";
    }
    file.close();
    std::cout << "Inventory saved to " << filename << ".\n";
}

void Inventory::loadFromFile(const std::string& filename) {
    std::ifstream file(filename);
    if (!file.is_open()) {
        // It's okay if file doesn't exist on first run
        return;
    }

    std::string line;
    while (std::getline(file, line)) {
        std::stringstream ss(line);
        std::string name, quantityStr, unit, thresholdStr;
        
        if (std::getline(ss, name, ',') && 
            std::getline(ss, quantityStr, ',') && 
            std::getline(ss, unit, ',')) { // Changed to comma delimiter for unit to read threshold
            
            int threshold = 10; // Default
            if (std::getline(ss, thresholdStr)) {
                try {
                    threshold = std::stoi(thresholdStr);
                } catch (...) {}
            }

            try {
                int quantity = std::stoi(quantityStr);
                stock[name] = Ingredient(name, quantity, unit, threshold);
            } catch (...) {
                std::cerr << "Error parsing line: " << line << "\n";
            }
        }
        // Fallback for old format (without threshold)
        else {
             // Reset stringstream and try parsing old format: name,quantity,unit (end of line)
             std::stringstream ss2(line);
             if (std::getline(ss2, name, ',') && 
                 std::getline(ss2, quantityStr, ',') && 
                 std::getline(ss2, unit)) {
                 try {
                     int quantity = std::stoi(quantityStr);
                     stock[name] = Ingredient(name, quantity, unit);
                 } catch (...) {}
             }
        }
    }
    file.close();
    std::cout << "Inventory loaded from " << filename << ".\n";
}
