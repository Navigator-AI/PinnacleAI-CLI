#include "Inventory.h"
#include "Menu.h"
#include "OrderManager.h"
#include <iostream>
#include <string>
#include <limits>

void printMainMenu() {
    std::cout << "\n=== Kitchen Management System ===\n";
    std::cout << "1. Manage Inventory (Add Ingredients)\n";
    std::cout << "2. Manage Menu (Add Dish / Add Recipe)\n";
    std::cout << "3. View Menu\n";
    std::cout << "4. Place Order\n";
    std::cout << "5. View Inventory\n";
    std::cout << "6. View Sales Report\n";
    std::cout << "7. Check Low Stock\n";
    std::cout << "8. View Recipe\n";
    std::cout << "9. Exit\n";
    std::cout << "Select an option: ";
}

int main() {
    Inventory inventory;
    Menu menu;
    
    // Load data persistence
    inventory.loadFromFile("inventory.txt");
    menu.loadFromFile("menu.txt");

    OrderManager orderManager(inventory, menu);

    // Initial setup for testing
    // inventory.addIngredient("Tomato", 100, "units");
    // inventory.addIngredient("Cheese", 50, "slices");
    // menu.addDish("Pizza", 12.50);
    // menu.addIngredientToDish("Pizza", "Tomato", 2);
    // menu.addIngredientToDish("Pizza", "Cheese", 5);

    int choice;
    while (true) {
        printMainMenu();
        if (!(std::cin >> choice)) {
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "Invalid input. Please enter a number.\n";
            continue;
        }

        if (choice == 9) {
            std::cout << "Saving data...\n";
            inventory.saveToFile("inventory.txt");
            menu.saveToFile("menu.txt");
            std::cout << "Exiting...\n";
            break;
        }

        switch (choice) {
            case 1: {
                std::string name, unit;
                int qty, threshold;
                std::cout << "Enter Ingredient Name: ";
                std::cin >> name;
                std::cout << "Enter Quantity: ";
                std::cin >> qty;
                std::cout << "Enter Unit (e.g., kg, pcs): ";
                std::cin >> unit;
                std::cout << "Enter Low Stock Threshold (default 10): ";
                if (std::cin >> threshold) {
                    inventory.addIngredient(name, qty, unit, threshold);
                } else {
                    std::cin.clear();
                    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
                    inventory.addIngredient(name, qty, unit);
                }
                break;
            }
            case 2: {
                int subChoice;
                std::cout << "1. Add New Dish\n2. Add Ingredient to Dish\nSelect: ";
                std::cin >> subChoice;
                if (subChoice == 1) {
                    std::string name;
                    double price;
                    std::cout << "Enter Dish Name: ";
                    std::cin >> name;
                    std::cout << "Enter Price: ";
                    std::cin >> price;
                    menu.addDish(name, price);
                } else if (subChoice == 2) {
                    std::string dName, iName;
                    int qty;
                    std::cout << "Enter Dish Name: ";
                    std::cin >> dName;
                    std::cout << "Enter Ingredient Name: ";
                    std::cin >> iName;
                    std::cout << "Enter Quantity Required: ";
                    std::cin >> qty;
                    menu.addIngredientToDish(dName, iName, qty);
                }
                break;
            }
            case 3:
                menu.printMenu();
                break;
            case 4: {
                std::string dName;
                std::cout << "Enter Dish Name to Order: ";
                std::cin >> dName;
                orderManager.placeOrder(dName);
                break;
            }
            case 5:
                inventory.printInventory();
                break;
            case 6:
                orderManager.printSalesReport();
                break;
            case 7:
                inventory.printLowStockAlerts();
                break;
            case 8: {
                std::string dName;
                std::cout << "Enter Dish Name: ";
                std::cin >> dName;
                menu.printDishRecipe(dName);
                break;
            }
            default:
                std::cout << "Invalid option. Try again.\n";
        }
    }

    return 0;
}
