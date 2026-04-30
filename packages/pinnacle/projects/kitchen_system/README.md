# Kitchen Management System

A C++ CLI-based application to manage kitchen inventory, recipes, and orders.

## Features

- **Inventory Management**: Add ingredients and track stock levels.
- **Menu Management**: Create dishes with specific recipes (ingredients and quantities).
- **Order Processing**: Place orders which automatically deduct ingredients from inventory.
- **Sales Reporting**: View total revenue and order history.
- **Data Persistence**: Inventory and Menu data are saved to `inventory.txt` and `menu.txt` respectively and loaded on startup.
- **Low Stock Alerts**: Automatic warnings when ingredient stock falls below a threshold (default 10 units).
- **Recipe Viewing**: Inspect ingredients required for any dish.

## Prerequisites

- C++ Compiler (supporting C++17)
- Make

## Build Instructions

1. Navigate to the project directory:

   ```bash
   cd projects/kitchen_system
   ```

2. Compile the project using `make`:

   ```bash
   make
   ```

   This will create an executable named `kitchen_system`.

3. (Optional) Clean build artifacts:
   ```bash
   make clean
   ```

## Usage

Run the application:

```bash
./kitchen_system
```

### Main Menu Options

1. **Manage Inventory**: Add new ingredients or restock existing ones.
2. **Manage Menu**: Add new dishes and define their recipes.
3. **Take Order**: Process a customer order. Checks stock and updates inventory.
4. **View Sales Report**: See total revenue and a list of all processed orders.
5. **View Recipes**: Show the ingredients needed for a specific dish.
6. **Exit**: Save data and close the application.

## Data Files

- `inventory.txt`: Stores ingredient data (Name, Quantity, Threshold).
- `menu.txt`: Stores dish data (Name, Price, Ingredients).

These files are created automatically in the working directory when you exit the application.
