class SimpleCalculator {
    constructor() {
        this.display = document.getElementById('displayValue');
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.displayExpression = '0'; // Track full expression for display
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Number buttons
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.inputNumber(e.target.dataset.number);
            });
        });

        // Operator buttons
        document.querySelectorAll('[data-operator]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.inputOperator(e.target.dataset.operator);
            });
        });

        // Function buttons
        document.getElementById('decimalBtn').addEventListener('click', () => {
            this.inputDecimal();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clear();
        });

        document.getElementById('backspaceBtn').addEventListener('click', () => {
            this.backspace();
        });

        document.getElementById('equalsBtn').addEventListener('click', () => {
            this.calculate();
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }

    inputNumber(number) {
        if (this.waitingForNewInput) {
            this.currentInput = number;
            this.waitingForNewInput = false;
        } else {
            this.currentInput = this.currentInput === '0' ? number : this.currentInput + number;
        }
        this.updateDisplayExpression();
        this.updateDisplay();
    }

    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentInput);

        if (this.previousInput === '') {
            this.previousInput = inputValue;
        } else if (this.operator && !this.waitingForNewInput) {
            const result = this.performCalculation();
            if (result === null) return;
            
            this.currentInput = String(result);
            this.previousInput = result;
        }

        this.waitingForNewInput = true;
        this.operator = nextOperator;
        this.updateDisplayExpression();
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.waitingForNewInput) {
            this.currentInput = '0.';
            this.waitingForNewInput = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
        this.updateDisplayExpression();
        this.updateDisplay();
    }

    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.displayExpression = '0';
        this.updateDisplay();
    }

    backspace() {
        if (!this.waitingForNewInput) {
            this.currentInput = this.currentInput.length > 1 ? 
                this.currentInput.slice(0, -1) : '0';
            this.updateDisplayExpression();
            this.updateDisplay();
        }
    }

    calculate() {
        if (this.operator && this.previousInput !== '' && !this.waitingForNewInput) {
            const result = this.performCalculation();
            if (result === null) return;
            
            this.currentInput = String(result);
            this.previousInput = '';
            this.operator = null;
            this.waitingForNewInput = true;
            this.displayExpression = String(result);
            this.updateDisplay();
        }
    }

    performCalculation() {
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        let result;

        switch (this.operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    return null;
                }
                result = prev / current;
                break;
            case '%':
                result = prev * (current / 100);
                break;
            default:
                return null;
        }

        // Round to prevent floating point errors
        result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
        
        // Check for invalid results
        if (!isFinite(result)) {
            this.showError('Invalid calculation');
            return null;
        }

        return `= `+ result;
    }

    updateDisplayExpression() {
        if (this.previousInput !== '' && this.operator && !this.waitingForNewInput) {
            // Show full expression: previousInput + operator + currentInput
            this.displayExpression = `${this.previousInput}${this.operator}${this.currentInput}`;
        } else if (this.previousInput !== '' && this.operator && this.waitingForNewInput) {
            // Show partial expression: previousInput + operator
            this.displayExpression = `${this.previousInput}${this.operator}`;
        } else {
            // Show current input only
            this.displayExpression = this.currentInput;
        }
    }

    updateDisplay() {
        this.display.textContent = this.displayExpression;
    }

    showError(message) {
        this.display.textContent = message;
        setTimeout(() => {
            this.clear();
        }, 2000);
    }

    handleKeyboard(e) {
        // Numbers
        if (e.key >= '0' && e.key <= '9') {
            this.inputNumber(e.key);
        }
        
        // Operators
        switch (e.key) {
            case '+':
                this.inputOperator('+');
                break;
            case '-':
                this.inputOperator('-');
                break;
            case '*':
                this.inputOperator('×');
                break;
            case '/':
                e.preventDefault(); // Prevent page search
                this.inputOperator('÷');
                break;
            case '%':
                this.inputOperator('%');
                break;
            case '.':
                this.inputDecimal();
                break;
            case 'Enter':
            case '=':
                e.preventDefault();
                this.calculate();
                break;
            case 'Escape':
            case 'c':
            case 'C':
                this.clear();
                break;
            case 'Backspace':
                e.preventDefault();
                this.backspace();
                break;
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SimpleCalculator();
});
