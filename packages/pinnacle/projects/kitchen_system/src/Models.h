#ifndef MODELS_H
#define MODELS_H

#include <string>
#include <map>
#include <vector>

struct Ingredient {
    std::string name;
    int quantity;
    std::string unit; // e.g., "kg", "liters", "units"
    int threshold;

    Ingredient(std::string n = "", int q = 0, std::string u = "", int t = 10) 
        : name(n), quantity(q), unit(u), threshold(t) {}
};

struct Dish {
    std::string name;
    double price;
    // Map of ingredient name to quantity required
    std::map<std::string, int> recipe;

    Dish(std::string n = "", double p = 0.0) : name(n), price(p) {}
};

#endif // MODELS_H
