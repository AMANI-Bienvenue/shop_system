// Professional Business Analytics Module
// Advanced financial calculations and visualizations

let chartInstances = {};

// Calculate comprehensive financial metrics
function calculateFinancialMetrics() {
    const records = JSON.parse(localStorage.getItem('inventoryRecords') || '[]');
    
    let incomingRecords = records.filter(r => r.type === 'incoming');
    let outgoingRecords = records.filter(r => r.type === 'outgoing');
    
    // Revenue & Cost Calculations
    let totalRevenue = 0;
    let totalCost = 0;
    let totalItemsSold = 0;
    let totalItemsBought = 0;
    
    outgoingRecords.forEach(r => {
        totalRevenue += r.quantity * r.price;
        totalItemsSold += r.quantity;
    });
    
    incomingRecords.forEach(r => {
        totalCost += r.quantity * r.price;
        totalItemsBought += r.quantity;
    });
    
    // Calculate inventory value
    const inventory = {};
    records.forEach(r => {
        if (!inventory[r.product]) {
            inventory[r.product] = {
                quantityIn: 0,
                quantityOut: 0,
                totalCostIn: 0
            };
        }
        if (r.type === 'incoming') {
            inventory[r.product].quantityIn += r.quantity;
            inventory[r.product].totalCostIn += r.quantity * r.price;
        } else {
            inventory[r.product].quantityOut += r.quantity;
        }
    });
    
    let inventoryValue = 0;
    let currentStock = 0;
    Object.entries(inventory).forEach(([product, data]) => {
        const currentQty = data.quantityIn - data.quantityOut;
        const avgPrice = data.quantityIn > 0 ? data.totalCostIn / data.quantityIn : 0;
        inventoryValue += currentQty * avgPrice;
        currentStock += currentQty;
    });
    
    // Profitability Metrics
    const grossProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue * 100) : 0;
    const roi = totalCost > 0 ? (grossProfit / totalCost * 100) : 0;
    
    // Average calculations
    const avgTransaction = (records.length > 0) ? ((totalRevenue + totalCost) / records.length) : 0;
    const avgSale = outgoingRecords.length > 0 ? (totalRevenue / outgoingRecords.length) : 0;
    const avgPurchase = incomingRecords.length > 0 ? (totalCost / incomingRecords.length) : 0;
    
    // Find highest transactions
    const highestSale = outgoingRecords.length > 0 
        ? Math.max(...outgoingRecords.map(r => r.quantity * r.price))
        : 0;
    const highestPurchase = incomingRecords.length > 0
        ? Math.max(...incomingRecords.map(r => r.quantity * r.price))
        : 0;
    
    // Break-even calculation
    const breakEven = totalCost > 0 ? Math.ceil(totalItemsBought * (grossProfit / totalCost)) : 0;
    
    return {
        totalRevenue,
        totalCost,
        grossProfit,
        profitMargin,
        roi,
        avgTransaction,
        avgSale,
        avgPurchase,
        highestSale,
        highestPurchase,
        totalItemsSold,
        totalItemsBought,
        inventoryValue,
        currentStock,
        totalTransactions: records.length,
        incomingCount: incomingRecords.length,
        outgoingCount: outgoingRecords.length,
        breakEven,
        records,
        incomingRecords,
        outgoingRecords,
        inventory
    };
}

// Update dashboard with professional metrics
function updateProfessionalDashboard() {
    const metrics = calculateFinancialMetrics();
    
    // Update main cards
    document.getElementById('totalProducts').textContent = metrics.currentStock;
    document.getElementById('totalRevenue').textContent = 'Rwf ' + formatAmount(metrics.totalRevenue);
    document.getElementById('totalCost').textContent = 'Rwf ' + formatAmount(metrics.totalCost);
    document.getElementById('profitLoss').textContent = (metrics.grossProfit >= 0 ? '+ ' : '') + 'Rwf ' + formatAmount(metrics.grossProfit);
    document.getElementById('profitMargin').textContent = metrics.profitMargin.toFixed(2) + '%';
    document.getElementById('transactionCount').textContent = metrics.totalTransactions;
    
    // Update metrics
    document.getElementById('avgTransaction').textContent = 'Rwf ' + formatAmount(metrics.avgTransaction);
    document.getElementById('inventoryValue').textContent = 'Rwf ' + formatAmount(metrics.inventoryValue);
    document.getElementById('itemsSold').textContent = metrics.totalItemsSold;
    document.getElementById('roi').textContent = metrics.roi.toFixed(2) + '%';
    
    // Update Financial Report Section
    document.getElementById('finRevenue').textContent = 'Rwf ' + formatAmount(metrics.totalRevenue);
    document.getElementById('finAvgSale').textContent = 'Rwf ' + formatAmount(metrics.avgSale);
    document.getElementById('finHighestSale').textContent = 'Rwf ' + formatAmount(metrics.highestSale);
    document.getElementById('finSalesCount').textContent = metrics.outgoingCount;
    
    document.getElementById('finCost').textContent = 'Rwf ' + formatAmount(metrics.totalCost);
    document.getElementById('finAvgPurchase').textContent = 'Rwf ' + formatAmount(metrics.avgPurchase);
    document.getElementById('finHighestPurchase').textContent = 'Rwf ' + formatAmount(metrics.highestPurchase);
    document.getElementById('finPurchaseCount').textContent = metrics.incomingCount;
    
    document.getElementById('finGrossProfit').textContent = (metrics.grossProfit >= 0 ? '+ ' : '') + 'Rwf ' + formatAmount(metrics.grossProfit);
    document.getElementById('finProfitMargin').textContent = metrics.profitMargin.toFixed(2) + '%';
    document.getElementById('finROI').textContent = metrics.roi.toFixed(2) + '%';
    document.getElementById('finBreakeven').textContent = metrics.breakEven + ' units';
    
    // Update top performers
    updateTopPerformers(metrics.records);
    
    // Initialize charts
    initializeCharts(metrics);
}

// Update top performing products
function updateTopPerformers(records) {
    const products = {};
    
    records.forEach(r => {
        if (!products[r.product]) {
            products[r.product] = { quantity: 0, revenue: 0, type: r.type };
        }
        if (r.type === 'outgoing') {
            products[r.product].quantity += r.quantity;
            products[r.product].revenue += r.quantity * r.price;
        }
    });
    
    const sorted = Object.entries(products)
        .sort((a, b) => b[1].revenue - a[1].revenue)
        .slice(0, 5);
    
    const html = sorted.map(([product, data]) => 
        `<div class="performance-item">
            🏆 <strong>${product}</strong> - Sold: ${data.quantity} units | Revenue: Rwf ${formatAmount(data.revenue)}
        </div>`
    ).join('');
    
    document.getElementById('topPerformers').innerHTML = html || '<p style="text-align: center; color: #999;">No sales data available</p>';
}

// Initialize all charts
function initializeCharts(metrics) {
    createProfitLossChart(metrics.records);
    createSalesVsPurchasesChart(metrics);
    createCategoryDistributionChart(metrics.records);
    createMonthlyTrendChart(metrics.records);
    createMarginByCategoryChart(metrics.records);
}

// Chart 1: Profit/Loss Over Time
function createProfitLossChart(records) {
    const ctx = document.getElementById('profitLossChart');
    if (!ctx) return;
    
    // Group by date
    const dateData = {};
    let cumulativeProfit = 0;
    
    records.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    records.forEach(r => {
        if (!dateData[r.date]) {
            dateData[r.date] = 0;
        }
        if (r.type === 'outgoing') {
            dateData[r.date] += (r.quantity * r.price);
        } else {
            dateData[r.date] -= (r.quantity * r.price);
        }
    });
    
    const labels = Object.keys(dateData).slice(-10);
    const data = labels.map(date => {
        cumulativeProfit += dateData[date];
        return cumulativeProfit;
    });
    
    if (chartInstances.profitLoss) chartInstances.profitLoss.destroy();
    
    chartInstances.profitLoss = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Cumulative Profit/Loss',
                data: data,
                borderColor: '#00d4ff',
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#00d4ff',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#e5e7eb' }
                }
            },
            scales: {
                y: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}

// Chart 2: Sales vs Purchases
function createSalesVsPurchasesChart(metrics) {
    const ctx = document.getElementById('salesVsPurchasesChart');
    if (!ctx) return;
    
    if (chartInstances.salesVsPurchases) chartInstances.salesVsPurchases.destroy();
    
    chartInstances.salesVsPurchases = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Purchases', 'Sales'],
            datasets: [{
                label: 'Amount (Rwf)',
                data: [metrics.totalCost, metrics.totalRevenue],
                backgroundColor: [
                    'rgba(255, 71, 87, 0.8)',
                    'rgba(16, 185, 129, 0.8)'
                ],
                borderColor: [
                    '#ff4757',
                    '#10b981'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#e5e7eb' } }
            },
            scales: {
                y: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}

// Chart 3: Category Distribution
function createCategoryDistributionChart(records) {
    const ctx = document.getElementById('categoryDistributionChart');
    if (!ctx) return;
    
    const categoryData = {};
    const colors = ['#00d4ff', '#10b981', '#ffa502', '#ff4757', '#8b5cf6', '#ec4899'];
    
    records.forEach(r => {
        if (!categoryData[r.category]) {
            categoryData[r.category] = 0;
        }
        categoryData[r.category] += r.quantity;
    });
    
    if (chartInstances.category) chartInstances.category.destroy();
    
    chartInstances.category = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoryData),
            datasets: [{
                data: Object.values(categoryData),
                backgroundColor: colors,
                borderColor: '#1a1f2e',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#e5e7eb' },
                    position: 'bottom'
                }
            }
        }
    });
}

// Chart 4: Monthly Trends
function createMonthlyTrendChart(records) {
    const ctx = document.getElementById('monthlyTrendChart');
    if (!ctx) return;
    
    const monthData = {};
    
    records.forEach(r => {
        const date = new Date(r.date);
        const month = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
        
        if (!monthData[month]) {
            monthData[month] = { income: 0, expense: 0 };
        }
        
        if (r.type === 'outgoing') {
            monthData[month].income += r.quantity * r.price;
        } else {
            monthData[month].expense += r.quantity * r.price;
        }
    });
    
    const labels = Object.keys(monthData).sort().slice(-6);
    const income = labels.map(m => monthData[m].income);
    const expense = labels.map(m => monthData[m].expense);
    
    if (chartInstances.monthly) chartInstances.monthly.destroy();
    
    chartInstances.monthly = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Revenue',
                    data: income,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    tension: 0.4
                },
                {
                    label: 'Cost',
                    data: expense,
                    borderColor: '#ff4757',
                    backgroundColor: 'rgba(255, 71, 87, 0.1)',
                    borderWidth: 2,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#e5e7eb' } }
            },
            scales: {
                y: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}

// Chart 5: Profit Margin by Category
function createMarginByCategoryChart(records) {
    const ctx = document.getElementById('marginByCategory');
    if (!ctx) return;
    
    const categoryData = {};
    
    records.forEach(r => {
        if (!categoryData[r.category]) {
            categoryData[r.category] = { cost: 0, revenue: 0 };
        }
        
        if (r.type === 'outgoing') {
            categoryData[r.category].revenue += r.quantity * r.price;
        } else {
            categoryData[r.category].cost += r.quantity * r.price;
        }
    });
    
    const margins = {};
    Object.entries(categoryData).forEach(([cat, data]) => {
        const profit = data.revenue - data.cost;
        margins[cat] = data.revenue > 0 ? (profit / data.revenue * 100) : 0;
    });
    
    if (chartInstances.margin) chartInstances.margin.destroy();
    
    chartInstances.margin = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(margins),
            datasets: [{
                label: 'Profit Margin (%)',
                data: Object.values(margins),
                backgroundColor: Object.values(margins).map(m => m >= 0 ? '#10b981' : '#ff4757'),
                borderColor: Object.values(margins).map(m => m >= 0 ? '#059669' : '#dc2626'),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#e5e7eb' } }
            },
            scales: {
                y: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    ticks: { color: '#a1a5b4' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}

// Export financial report
function exportFinancialReport() {
    const metrics = calculateFinancialMetrics();
    
    let report = 'PROFESSIONAL FINANCIAL REPORT\n';
    report += '='.repeat(60) + '\n';
    report += `Generated: ${new Date().toLocaleString()}\n\n`;
    
    report += 'EXECUTIVE SUMMARY\n' + '-'.repeat(60) + '\n';
    report += `Total Revenue: Rwf ${formatAmount(metrics.totalRevenue)}\n`;
    report += `Total Cost: Rwf ${formatAmount(metrics.totalCost)}\n`;
    report += `Gross Profit: Rwf ${formatAmount(metrics.grossProfit)}\n`;
    report += `Profit Margin: ${metrics.profitMargin.toFixed(2)}%\n`;
    report += `Return on Investment (ROI): ${metrics.roi.toFixed(2)}%\n`;
    report += `Current Inventory Value: Rwf ${formatAmount(metrics.inventoryValue)}\n`;
    report += `Current Stock Level: ${metrics.currentStock} units\n\n`;
    
    report += 'DETAILED METRICS\n' + '-'.repeat(60) + '\n';
    report += `Items Sold: ${metrics.totalItemsSold}\n`;
    report += `Items Purchased: ${metrics.totalItemsBought}\n`;
    report += `Average Transaction Value: Rwf ${formatAmount(metrics.avgTransaction)}\n`;
    report += `Average Sale Value: Rwf ${formatAmount(metrics.avgSale)}\n`;
    report += `Average Purchase Value: Rwf ${formatAmount(metrics.avgPurchase)}\n`;
    report += `Highest Single Sale: Rwf ${formatAmount(metrics.highestSale)}\n`;
    report += `Highest Single Purchase: Rwf ${formatAmount(metrics.highestPurchase)}\n`;
    report += `Break-even Stock Level: ${metrics.breakEven} units\n\n`;
    
    // Category breakdown
    report += 'CATEGORY ANALYSIS\n' + '-'.repeat(60) + '\n';
    const categoryData = {};
    metrics.records.forEach(r => {
        if (!categoryData[r.category]) {
            categoryData[r.category] = { count: 0, value: 0 };
        }
        categoryData[r.category].count++;
        categoryData[r.category].value += r.quantity * r.price;
    });
    
    Object.entries(categoryData).forEach(([cat, data]) => {
        report += `${cat}: ${data.count} transactions | Rwf ${formatAmount(data.value)}\n`;
    });
    
    const csv = convertToCSV(report);
    downloadFile(csv, 'financial_report_' + new Date().toISOString().split('T')[0] + '.txt');
}

// Print financial report
function printFinancialReport() {
    const metrics = calculateFinancialMetrics();
    
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Financial Report</title>');
    printWindow.document.write('<style>body{font-family:Arial;margin:20px;background:#0f1419;color:#e5e7eb;}h2{color:#00d4ff;}.metric{margin:10px 0;display:flex;justify-content:space-between;border-bottom:1px solid #333;}</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>Professional Financial Report</h1>');
    printWindow.document.write(`<p>Generated: ${new Date().toLocaleString()}</p>`);
    
    printWindow.document.write('<h2>Executive Summary</h2>');
    printWindow.document.write(`<div class="metric"><span>Total Revenue:</span> <strong>Rwf ${formatAmount(metrics.totalRevenue)}</strong></div>`);
    printWindow.document.write(`<div class="metric"><span>Total Cost:</span> <strong>Rwf ${formatAmount(metrics.totalCost)}</strong></div>`);
    printWindow.document.write(`<div class="metric"><span>Gross Profit:</span> <strong>Rwf ${formatAmount(metrics.grossProfit)}</strong></div>`);
    printWindow.document.write(`<div class="metric"><span>Profit Margin:</span> <strong>${metrics.profitMargin.toFixed(2)}%</strong></div>`);
    printWindow.document.write(`<div class="metric"><span>ROI:</span> <strong>${metrics.roi.toFixed(2)}%</strong></div>`);
    
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}

// Helper function to convert to CSV
function convertToCSV(text) {
    return text;
}

// Helper function to download file
function downloadFile(content, filename) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Format amount helper
function formatAmount(amount) {
    return parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Initialize on document ready
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        updateProfessionalDashboard();
    }, 500);
});
