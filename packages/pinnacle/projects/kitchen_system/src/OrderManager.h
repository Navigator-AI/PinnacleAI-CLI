#ifndef ORDER_MANAGER_H
#define ORDER_MANAGER_H

#include "Inventory.h"
#include "Menu.h"
#include <vector>
#include <string>

class OrderManager {
private:
    Inventory& inventory;
    Menu& menu;
    double totalRevenue;
    std::vector<std::string> orderHistory;

public:
    OrderManager(Inventory& inv, Menu& m) : inventory(inv), menu(m), totalRevenue(0.0) {}

    bool placeOrder(const std::string& dishName);
    double getTotalRevenue() const;
    void printSalesReport() const;
};

#endif // ORDER_MANAGER_H
