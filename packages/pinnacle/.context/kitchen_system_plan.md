# Kitchen Management System - Project Plan

## Goal

Build a C++ CLI-based Kitchen Management System to manage inventory, recipes, and orders.

## Requirements

1.  **Inventory Management**: Track ingredients and their quantities.
2.  **Menu Management**: Define dishes and their required ingredients.
3.  **Order Processing**: Accept orders, check ingredient availability, and deduct used ingredients.
4.  **Reporting**: View current inventory and sales history (optional/basic).
5.  **Interface**: Simple text-based menu for user interaction.

## Tech Stack

- Language: C++ (C++17 standard)
- Build System: CMake or simple Makefile (will use Makefile for simplicity in this environment)
- Standard Library: usage of `vector`, `map`, `string`, `iostream`.

## Architecture

- **Ingredient**: Struct/Class representing an item in stock.
- **Inventory**: Class to manage the collection of Ingredients.
- **Dish**: Struct/Class representing a menu item with a price and recipe (list of ingredients needed).
- **Menu**: Class to store available Dishes.
- **OrderSystem**: Class to handle incoming orders and interact with Menu and Inventory.
- **Main**: Entry point handling the user input loop.
