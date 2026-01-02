// 全局变量
let profitChart;
let calendar;
let records = [];

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化数据
    loadRecords();
    
    // 设置默认日期为今天
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    // 初始化图表
    initChart();
    
    // 初始化日历
    initCalendar();
    
    // 绑定表单提交事件
    document.getElementById('recordForm').addEventListener('submit', handleFormSubmit);
});

// 从localStorage加载记录
function loadRecords() {
    const stored = localStorage.getItem('stockProfitRecords');
    if (stored) {
        records = JSON.parse(stored);
        // 按日期排序
        records.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
}

// 保存记录到localStorage
function saveRecords() {
    localStorage.setItem('stockProfitRecords', JSON.stringify(records));
}

// 处理表单提交
function handleFormSubmit(e) {
    e.preventDefault();
    
    // 获取表单数据
    const date = document.getElementById('date').value;
    const profit = parseFloat(document.getElementById('profit').value);
    const stocks = document.getElementById('stocks').value;
    
    // 检查是否已存在该日期的记录
    const existingIndex = records.findIndex(record => record.date === date);
    
    if (existingIndex >= 0) {
        // 更新现有记录
        records[existingIndex] = { date, profit, stocks };
        alert('记录已更新！');
    } else {
        // 添加新记录
        records.push({ date, profit, stocks });
        // 按日期排序
        records.sort((a, b) => new Date(a.date) - new Date(b.date));
        alert('记录已保存！');
    }
    
    // 保存到localStorage
    saveRecords();
    
    // 更新图表和日历
    updateChart();
    updateCalendar();
    
    // 清空表单（保留日期）
    document.getElementById('profit').value = '';
    document.getElementById('stocks').value = '';
}

// 初始化图表
function initChart() {
    const ctx = document.getElementById('profitChart').getContext('2d');
    
    // 准备图表数据
    const chartData = prepareChartData();
    
    profitChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: '盈亏额 (元)',
                data: chartData.profits,
                borderColor: '#00bfff',
                backgroundColor: 'rgba(0, 191, 255, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: function(context) {
                    const value = context.dataset.data[context.dataIndex];
                    return value >= 0 ? '#00ff88' : '#ff4444';
                },
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8,
                pointHoverBackgroundColor: function(context) {
                    const value = context.dataset.data[context.dataIndex];
                    return value >= 0 ? '#00ff88' : '#ff4444';
                },
                pointHoverBorderColor: '#ffffff',
                pointHoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: '#ffffff',
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 20, 30, 0.95)',
                    titleColor: '#00bfff',
                    bodyColor: '#ffffff',
                    borderColor: 'rgba(0, 191, 255, 0.5)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.y;
                            return `盈亏额: ${value.toFixed(2)}元`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: '日期',
                        color: '#b0c4de'
                    },
                    ticks: {
                        color: '#b0c4de',
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: {
                        color: 'rgba(0, 150, 255, 0.1)'
                    }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: '金额 (元)',
                        color: '#b0c4de'
                    },
                    ticks: {
                        color: '#b0c4de',
                        callback: function(value) {
                            return value.toFixed(2);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 150, 255, 0.1)'
                    },
                    beginAtZero: false,
                    suggestedMin: Math.min(...chartData.profits) * 1.1 || -100,
                    suggestedMax: Math.max(...chartData.profits) * 1.1 || 100
                }
            },
            elements: {
                line: {
                    borderJoinStyle: 'round'
                }
            }
        }
    });
}

// 准备图表数据
function prepareChartData() {
    const labels = records.map(record => record.date);
    const profits = records.map(record => record.profit);
    return { labels, profits };
}

// 更新图表
function updateChart() {
    const chartData = prepareChartData();
    profitChart.data.labels = chartData.labels;
    profitChart.data.datasets[0].data = chartData.profits;
    
    // 更新Y轴范围
    profitChart.options.scales.y.suggestedMin = Math.min(...chartData.profits) * 1.1 || -100;
    profitChart.options.scales.y.suggestedMax = Math.max(...chartData.profits) * 1.1 || 100;
    
    profitChart.update();
}

// 初始化日历
function initCalendar() {
    calendar = new FullCalendar.Calendar(document.getElementById('calendar'), {
        initialView: 'dayGridMonth',
        locale: 'zh-cn',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek'
        },
        events: prepareCalendarEvents(),
        eventClick: function(info) {
            info.jsEvent.preventDefault(); // 阻止默认行为
            showEventDetails(info.event);
        },
        dayClick: function(info) {
            // 点击日期时设置表单日期
            document.getElementById('date').value = info.dateStr;
            document.getElementById('profit').focus();
        },
        themeSystem: 'standard',
        height: 'auto'
    });
    
    calendar.render();
}

// 准备日历事件
function prepareCalendarEvents() {
    return records.map(record => {
        const profit = record.profit;
        let color = profit >= 0 ? '#00ff88' : '#ff4444';
        let textColor = '#000000';
        
        return {
            title: `${profit >= 0 ? '+' : ''}${profit.toFixed(2)}元`,
            start: record.date,
            backgroundColor: color,
            borderColor: color,
            textColor: textColor,
            extendedProps: {
                stocks: record.stocks
            }
        };
    });
}

// 更新日历
function updateCalendar() {
    const events = prepareCalendarEvents();
    calendar.removeAllEvents();
    calendar.addEventSource(events);
    calendar.refetchEvents();
}

// 显示事件详情
function showEventDetails(event) {
    const profit = parseFloat(event.title);
    const stocks = event.extendedProps.stocks;
    const date = event.startStr;
    
    let message = `日期: ${date}\n`;
    message += `盈亏额: ${profit >= 0 ? '+' : ''}${profit.toFixed(2)}元\n`;
    if (stocks) {
        message += `交易标的: ${stocks}`;
    }
    
    alert(message);
}

// 导出数据功能（可选）
function exportData() {
    const dataStr = JSON.stringify(records, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stock_profit_records_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// 导入数据功能（可选）
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                if (Array.isArray(importedData)) {
                    records = importedData;
                    records.sort((a, b) => new Date(a.date) - new Date(b.date));
                    saveRecords();
                    updateChart();
                    updateCalendar();
                    alert('数据导入成功！');
                } else {
                    alert('无效的数据格式！');
                }
            } catch (error) {
                alert('数据解析失败！');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// 添加导出和导入按钮（如果需要）
// 可以在HTML中添加按钮并调用这些函数