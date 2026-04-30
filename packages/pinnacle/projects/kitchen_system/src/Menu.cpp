#include "Menu.h"
#include <iostream>
#include <iomanip>
#include <fstream>
#include <sstream>

void Menu::addDish(const std::string& name, double price) {
    if (dishes.find(name) == dishes.end()) {
        dishes[name] = Dish(name, price);
        std::cout << "Added dish: " << name << " - $" << price << std::endl;
    } else {
        std::cout << "Dish " << name << " already exists. Updating price." << std::endl;
        dishes[name].price = price;
    }
}

void Menu::addIngredientToDish(const std::string& dishName, const std::string& ingredientName, int quantity) {
    if (dishes.find(dishName) != dishes.end()) {
        dishes[dishName].recipe[ingredientName] = quantity;
        std::cout << "Added " << quantity << " " << ingredientName << " to " << dishName << " recipe.\n";
    } else {
        std::cerr << "Error: Dish " << dishName << " not found.\n";
    }
}

const Dish* Menu::getDish(const std::string& name) const {
    auto it = dishes.find(name);
    if (it != dishes.end()) {
        return &(it->second);
    }
    return nullptr;
}

void Menu::printMenu() const {
    std::cout << "\n--- Menu ---\n";
    std::cout << std::left << std::setw(20) << "Dish Name" << "Price" << std::endl;
    std::cout << "--------------------\n";
    for (const auto& pair : dishes) {
        std::cout << std::left << std::setw(20) << pair.first << "$" << std::fixed << std::setprecision(2) << pair.second.price << std::endl;
    }
    std::cout << "--------------------\n";
}

void Menu::printDishRecipe(const std::string& name) const {
    auto it = dishes.find(name);
    if (it != dishes.end()) {
        std::cout << "\n--- Recipe for " << name << " ---\n";
        for (const auto& ing : it->second.recipe) {
            std::cout << std::left << std::setw(20) << ing.first << ing.second << std::endl;
        }
        std::cout << "-----------------------\n";
    } else {
        std::cout << "Dish not found.\n";
    }
}

bool Menu::hasDish(const std::string& name) const {
    return dishes.find(name) != dishes.end();
}

const std::map<std::string, Dish>& Menu::getDishes() const {
    return dishes;
}

void Menu::saveToFile(const std::string& filename) const {
    std::ofstream file(filename);
    if (!file.is_open()) {
        std::cerr << "Error: Could not open file " << filename << " for writing.\n";
        return;
    }

    for (const auto& pair : dishes) {
        // Save Dish: D,Name,Price
        file << "D," << pair.first << "," << pair.second.price << "\n";
        // Save Ingredients: R,IngredientName,Quantity
        for (const auto& ing : pair.second.recipe) {
            file << "R," << ing.first << "," << ing.second << "\n";
        }
    }
    file.close();
    std::cout << "Menu saved to " << filename << ".\n";
}

void Menu::loadFromFile(const std::string& filename) {
    std::ifstream file(filename);
    if (!file.is_open()) {
        return;
    }

    std::string line;
    std::string currentDishName = "";

    while (std::getline(file, line)) {
        std::stringstream ss(line);
        std::string type, p1, p2;

        if (std::getline(ss, type, ',')) {
            if (type == "D") {
                if (std::getline(ss, p1, ',') && std::getline(ss, p2)) {
                    std::string name = p1;
                    double price = std::stod(p2);
                    dishes[name] = Dish(name, price);
                    currentDishName = name;
                }
            } else if (type == "R") {
                if (std::getline(ss, p1, ',') && std::getline(ss, p2)) {
                    if (!currentDishName.empty()) {
                        std::string ingName = p1;
                        int qty = std::stoi(p2);
                        dishes[currentDishName].recipe[ingName] = qty;
                    }
                }
            }
        }
    }
    file.close();
    std::cout << "Menu loaded from " << filename << ".\n";
}
