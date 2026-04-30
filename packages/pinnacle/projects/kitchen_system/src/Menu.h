#ifndef MENU_H
#define MENU_H

#include "Models.h"
#include <map>
#include <string>
#include <vector>

class Menu {
private:
    std::map<std::string, Dish> dishes;

public:
    void addDish(const std::string& name, double price);
    void addIngredientToDish(const std::string& dishName, const std::string& ingredientName, int quantity);
    const Dish* getDish(const std::string& name) const;
    void printMenu() const;
    void printDishRecipe(const std::string& name) const;
    bool hasDish(const std::string& name) const;
    const std::map<std::string, Dish>& getDishes() const;

    void saveToFile(const std::string& filename) const;
    void loadFromFile(const std::string& filename);
};

#endif // MENU_H
