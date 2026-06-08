// Shop Inventory Management System - Frontend Script
// This script contains helper functions for the inventory system

// Format amount with commas as thousand separators
function formatAmount(amount) {
    return parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Initialize local storage with demo data if empty
function initializeDemoData() {
    var existingRecords = localStorage.getItem('inventoryRecords');
    if (!existingRecords) {
        var demoRecords = [
            {
                type: 'incoming',
                product: 'Laptop HP',
                category: 'Electronics',
                quantity: 10,
                price: 45000,
                supplier: 'Tech Supplies Co.',
                date: '2024-01-10',
                notes: 'First batch',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 1000000
            },
            {
                type: 'incoming',
                product: 'Office Chair',
                category: 'Furniture',
                quantity: 20,
                price: 8000,
                supplier: 'Furniture World',
                date: '2024-01-12',
                notes: 'Ergonomic chairs',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 900000
            },
            {
                type: 'outgoing',
                product: 'Laptop HP',
                category: 'Electronics',
                quantity: 3,
                price: 55000,
                customer: 'ABC Company',
                date: '2024-01-15',
                notes: 'Corporate sale',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 800000
            },
            {
                type: 'incoming',
                product: 'Notebook Pad',
                category: 'Stationery',
                quantity: 100,
                price: 200,
                supplier: 'Paper World',
                date: '2024-01-18',
                notes: 'Office supplies',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 700000
            },
            {
                type: 'outgoing',
                product: 'Office Chair',
                category: 'Furniture',
                quantity: 5,
                price: 10000,
                customer: 'XYZ Solutions',
                date: '2024-01-20',
                notes: 'Bulk order',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 600000
            },
            {
                type: 'outgoing',
                product: 'Notebook Pad',
                category: 'Stationery',
                quantity: 50,
                price: 300,
                customer: 'School District',
                date: '2024-01-22',
                notes: 'Educational supplies',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 500000
            },
            {
                type: 'incoming',
                product: 'USB Hub',
                category: 'Electronics',
                quantity: 30,
                price: 3500,
                supplier: 'Tech Supplies Co.',
                date: '2024-01-25',
                notes: '',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 400000
            },
            {
                type: 'outgoing',
                product: 'USB Hub',
                category: 'Electronics',
                quantity: 8,
                price: 5000,
                customer: 'Tech Store',
                date: '2024-01-28',
                notes: 'Retail sale',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 300000
            },
            {
                type: 'incoming',
                product: 'Monitor 27"',
                category: 'Electronics',
                quantity: 5,
                price: 25000,
                supplier: 'Display Tech',
                date: '2024-02-01',
                notes: '4K monitors',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 200000
            },
            {
                type: 'outgoing',
                product: 'Monitor 27"',
                category: 'Electronics',
                quantity: 2,
                price: 32000,
                customer: 'Design Studio',
                date: '2024-02-05',
                notes: 'Professional setup',
                timestamp: new Date().toLocaleString(),
                id: Date.now() - 100000
            }
        ];
        localStorage.setItem('inventoryRecords', JSON.stringify(demoRecords));
    }
}

// Call initialization on page load
document.addEventListener('DOMContentLoaded', initializeDemoData);

// Export data to CSV
function exportToCSV() {
    var records = JSON.parse(localStorage.getItem('inventoryRecords') || '[]');
    var csv = 'Type,Product,Category,Quantity,Price (Rwf),Date,Details\n';

    records.forEach(function(r) {
        var details = r.type === 'incoming' ? r.supplier : r.customer;
        csv += r.type + ',' + r.product + ',' + r.category + ',' + r.quantity + ',' + r.price + ',' + r.date + ',' + details + '\n';
    });

    var element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', 'inventory_' + new Date().toISOString().split('T')[0] + '.csv');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Delete record function
function deleteRecord(id) {
    if (confirm('Are you sure you want to delete this record?')) {
        var records = JSON.parse(localStorage.getItem('inventoryRecords') || '[]');
        records = records.filter(function(r) { return r.id !== id; });
        localStorage.setItem('inventoryRecords', JSON.stringify(records));
        alert('Record deleted successfully');
        location.reload();
    }
}

// Setup search and filter functionality
function setupSearchFunctionality() {
    var searchBox = document.getElementById('searchInventory');
    var filterSelect = document.getElementById('filterCategory');

    if (searchBox) {
        searchBox.addEventListener('input', function() {
            filterInventoryTable();
        });
    }

    if (filterSelect) {
        filterSelect.addEventListener('change', function() {
            filterInventoryTable();
        });
    }
}

// Filter inventory table based on search and category
function filterInventoryTable() {
    var searchTerm = (document.getElementById('searchInventory') || {}).value.toLowerCase() || '';
    var categoryFilter = (document.getElementById('filterCategory') || {}).value || '';
    var rows = document.querySelectorAll('#inventoryBody tr');

    rows.forEach(function(row) {
        var productName = (row.cells[0] || {}).textContent.toLowerCase() || '';
        var category = (row.cells[1] || {}).textContent || '';

        var matchesSearch = productName.includes(searchTerm);
        var matchesCategory = categoryFilter === '' || category === categoryFilter;

        row.style.display = (matchesSearch && matchesCategory) ? '' : 'none';
    });
}

// Initialize search on page load
document.addEventListener('DOMContentLoaded', setupSearchFunctionality);

// Print functionality
function printInventory() {
    window.print();
}

// Generate report
function generateDetailedReport() {
    const records = JSON.parse(localStorage.getItem('inventoryRecords') || '[]');
    
    let report = 'INVENTORY MANAGEMENT REPORT\n';
    report += '='.repeat(50) + '\n';
    report += `Generated: ${new Date().toLocaleString()}\n\n`;

    // Summary
    let totalIncoming = 0;
    let totalOutgoing = 0;
    let incomingValue = 0;
    let outgoingValue = 0;

    records.forEach(r => {
        if (r.type === 'incoming') {
            totalIncoming += r.quantity;
            incomingValue += r.quantity * r.price;
        } else {
            totalOutgoing += r.quantity;
            outgoingValue += r.quantity * r.price;
        }
    });

    report += 'SUMMARY\n' + '-'.repeat(50) + '\n';
    report += `Total Items Received: ${totalIncoming}\n`;
    report += `Total Items Sold: ${totalOutgoing}\n`;
    report += `Current Stock: ${totalIncoming - totalOutgoing}\n`;
    report += `Total Incoming Value: Rwf ${formatAmount(incomingValue)}\n`;
    report += `Total Outgoing Value: Rwf ${formatAmount(outgoingValue)}\n`;
    report += `Profit/Loss: Rwf ${formatAmount(outgoingValue - incomingValue)}\n\n`;

    // Details
    report += 'TRANSACTION DETAILS\n' + '-'.repeat(50) + '\n';
    records.forEach(r => {
        report += `${r.type.toUpperCase()}: ${r.product} (${r.category})\n`;
        report += `  Qty: ${r.quantity} | Price: Rs. ${r.price} | Date: ${r.date}\n`;
        report += `  ${r.type === 'incoming' ? 'Supplier' : 'Customer'}: ${r.type === 'incoming' ? r.supplier : r.customer}\n\n`;
    });

    console.log(report);
    alert('Report generated. Check console for details.');
}
