#ifndef INVENTORY_H
#define INVENTORY_H

#include "Models.h"
#include <map>
#include <string>
#include <vector>

class Inventory {
private:
    std::map<std::string, Ingredient> stock;
    int vessel_count = 0;

public:
    void addIngredient(const std::string& name, int quantity, const std::string& unit, int threshold = 10);
    bool checkStock(const std::string& name, int quantity) const;
    void useIngredient(const std::string& name, int quantity);
    void printInventory() const;
    void printLowStockAlerts() const;
    bool hasIngredient(const std::string& name) const;

    void saveToFile(const std::string& filename) const;
    void loadFromFile(const std::string& filename);
};

#endif // INVENTORY_H
