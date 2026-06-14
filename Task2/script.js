// ===== CALCULATOR — SCRIPT =====
(function () {
    'use strict';

    // --- State ---
    let currentValue = '0';
    let previousValue = '';
    let operator = null;
    let shouldResetDisplay = false;
    let lastExpression = '';

    // --- DOM ---
    const displayValue = document.getElementById('displayValue');
    const expression = document.getElementById('expression');
    const buttons = document.querySelectorAll('.calc-btn');
    const operatorBtns = document.querySelectorAll('.calc-btn.operator');

    // --- Display ---
    function updateDisplay() {
        // Auto-shrink for long numbers
        if (currentValue.length > 12) {
            displayValue.classList.add('shrink');
        } else {
            displayValue.classList.remove('shrink');
        }
        displayValue.classList.remove('error');
        displayValue.textContent = formatNumber(currentValue);
    }

    function formatNumber(val) {
        if (val === 'Error' || val === 'Infinity' || val === '-Infinity') return 'Error';
        if (val.includes('.')) {
            const [intPart, decPart] = val.split('.');
            return Number(intPart).toLocaleString('en-US') + '.' + decPart;
        }
        if (val.length > 15) {
            return Number(val).toExponential(6);
        }
        return Number(val).toLocaleString('en-US');
    }

    function showError() {
        currentValue = 'Error';
        displayValue.textContent = 'Error';
        displayValue.classList.add('error');
    }

    function updateExpression() {
        expression.textContent = lastExpression;
    }

    // --- Operations ---
    function calculate(a, b, op) {
        const numA = parseFloat(a);
        const numB = parseFloat(b);
        let result;

        switch (op) {
            case '+': result = numA + numB; break;
            case '-': result = numA - numB; break;
            case '*': result = numA * numB; break;
            case '/':
                if (numB === 0) return null;
                result = numA / numB;
                break;
            default: return null;
        }

        // Avoid floating point issues
        return parseFloat(result.toPrecision(12)).toString();
    }

    function getOperatorSymbol(op) {
        const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
        return symbols[op] || op;
    }

    // --- Action Handlers ---
    function handleNumber(value) {
        if (currentValue === 'Error') {
            currentValue = '0';
        }
        if (shouldResetDisplay) {
            currentValue = '0';
            shouldResetDisplay = false;
        }
        if (currentValue === '0' && value !== '.') {
            currentValue = value;
        } else if (currentValue.length < 16) {
            currentValue += value;
        }
        updateDisplay();
    }

    function handleDecimal() {
        if (shouldResetDisplay) {
            currentValue = '0';
            shouldResetDisplay = false;
        }
        if (!currentValue.includes('.')) {
            currentValue += '.';
        }
        updateDisplay();
    }

    function handleOperator(value) {
        if (currentValue === 'Error') return;

        if (operator && !shouldResetDisplay) {
            // Chain operations
            const result = calculate(previousValue, currentValue, operator);
            if (result === null) {
                showError();
                operator = null;
                previousValue = '';
                lastExpression = '';
                updateExpression();
                return;
            }
            lastExpression = `${formatNumber(previousValue)} ${getOperatorSymbol(operator)} ${formatNumber(currentValue)} =`;
            currentValue = result;
            updateDisplay();
        }

        previousValue = currentValue;
        operator = value;
        shouldResetDisplay = true;
        lastExpression = `${formatNumber(previousValue)} ${getOperatorSymbol(value)}`;
        updateExpression();
        highlightOperator(value);
    }

    function handleEquals() {
        if (!operator || currentValue === 'Error') return;

        const result = calculate(previousValue, currentValue, operator);
        lastExpression = `${formatNumber(previousValue)} ${getOperatorSymbol(operator)} ${formatNumber(currentValue)} =`;

        if (result === null) {
            showError();
        } else {
            currentValue = result;
            updateDisplay();
        }

        updateExpression();
        previousValue = '';
        operator = null;
        shouldResetDisplay = true;
        clearOperatorHighlight();
    }

    function handleClear() {
        currentValue = '0';
        previousValue = '';
        operator = null;
        shouldResetDisplay = false;
        lastExpression = '';
        updateDisplay();
        updateExpression();
        clearOperatorHighlight();
    }

    function handleToggleSign() {
        if (currentValue === 'Error' || currentValue === '0') return;
        currentValue = currentValue.startsWith('-')
            ? currentValue.slice(1)
            : '-' + currentValue;
        updateDisplay();
    }

    function handlePercent() {
        if (currentValue === 'Error') return;
        currentValue = (parseFloat(currentValue) / 100).toString();
        updateDisplay();
    }

    function handleBackspace() {
        if (currentValue === 'Error') {
            handleClear();
            return;
        }
        if (shouldResetDisplay) return;
        if (currentValue.length === 1 || (currentValue.length === 2 && currentValue.startsWith('-'))) {
            currentValue = '0';
        } else {
            currentValue = currentValue.slice(0, -1);
        }
        updateDisplay();
    }

    // --- Operator Highlighting ---
    function highlightOperator(op) {
        operatorBtns.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.value === op);
        });
    }

    function clearOperatorHighlight() {
        operatorBtns.forEach((btn) => btn.classList.remove('active'));
    }

    // --- Button Press Animation ---
    function animateButton(btn) {
        btn.classList.remove('pressed');
        void btn.offsetWidth; // trigger reflow
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 150);
    }

    // --- Ripple Position ---
    function setRipplePosition(btn, x, y) {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty('--x', `${((x - rect.left) / rect.width) * 100}%`);
        btn.style.setProperty('--y', `${((y - rect.top) / rect.height) * 100}%`);
    }

    // --- Click Handler ---
    buttons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            setRipplePosition(btn, e.clientX, e.clientY);
            animateButton(btn);

            const action = btn.dataset.action;
            const value = btn.dataset.value;

            switch (action) {
                case 'number': handleNumber(value); break;
                case 'decimal': handleDecimal(); break;
                case 'operator': handleOperator(value); break;
                case 'equals': handleEquals(); break;
                case 'clear': handleClear(); break;
                case 'toggle-sign': handleToggleSign(); break;
                case 'percent': handlePercent(); break;
            }
        });
    });

    // --- Keyboard Support ---
    const keyMap = {
        '0': { action: 'number', value: '0', selector: '#btn0' },
        '1': { action: 'number', value: '1', selector: '#btn1' },
        '2': { action: 'number', value: '2', selector: '#btn2' },
        '3': { action: 'number', value: '3', selector: '#btn3' },
        '4': { action: 'number', value: '4', selector: '#btn4' },
        '5': { action: 'number', value: '5', selector: '#btn5' },
        '6': { action: 'number', value: '6', selector: '#btn6' },
        '7': { action: 'number', value: '7', selector: '#btn7' },
        '8': { action: 'number', value: '8', selector: '#btn8' },
        '9': { action: 'number', value: '9', selector: '#btn9' },
        '.': { action: 'decimal', selector: '#btnDecimal' },
        '+': { action: 'operator', value: '+', selector: '#btnAdd' },
        '-': { action: 'operator', value: '-', selector: '#btnSubtract' },
        '*': { action: 'operator', value: '*', selector: '#btnMultiply' },
        '/': { action: 'operator', value: '/', selector: '#btnDivide' },
        '%': { action: 'percent', selector: '#btnPercent' },
        'Enter': { action: 'equals', selector: '#btnEquals' },
        '=': { action: 'equals', selector: '#btnEquals' },
        'Escape': { action: 'clear', selector: '#btnClear' },
        'Delete': { action: 'clear', selector: '#btnClear' },
    };

    document.addEventListener('keydown', (e) => {
        const key = keyMap[e.key];
        if (key) {
            e.preventDefault();
            const btn = document.querySelector(key.selector);
            if (btn) animateButton(btn);

            switch (key.action) {
                case 'number': handleNumber(key.value); break;
                case 'decimal': handleDecimal(); break;
                case 'operator': handleOperator(key.value); break;
                case 'equals': handleEquals(); break;
                case 'clear': handleClear(); break;
                case 'percent': handlePercent(); break;
            }
        }

        if (e.key === 'Backspace') {
            e.preventDefault();
            handleBackspace();
        }
    });

    // --- Init ---
    updateDisplay();
})();
