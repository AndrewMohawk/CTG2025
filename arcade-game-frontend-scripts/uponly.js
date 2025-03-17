// Script to simulate Up Arrow key presses with controllable speed
// Controlled by: Home (start/stop), Page Up (increase speed), Page Down (decrease speed)
// Paste this into Chrome developer console

(function() {
    // Create a global control object
    window.upArrowSimulator = {
      running: false,
      baseDelay: 100,           // Starting delay in ms between keypresses (lower = faster)
      minDelay: 20,             // Minimum delay (maximum speed)
      maxDelay: 500,            // Maximum delay (minimum speed)
      speedStep: 10,            // How much to change speed per Page Up/Down press
      randomVariance: 0,       // Random variance to add/subtract from timing
      
      // Control methods
      start: function() {
        if (!this.running) {
          this.running = true;
          console.log(`Starting Up Arrow sequence (delay: ${this.baseDelay}ms)`);
          runKeyPressSequence();
        } else {
          console.log('Already running');
        }
      },
      
      stop: function() {
        this.running = false;
        console.log('Up Arrow sequence stopped');
      },
      
      increaseSpeed: function() {
        this.baseDelay = Math.max(this.minDelay, this.baseDelay - this.speedStep);
        console.log(`Speed increased (delay: ${this.baseDelay}ms)`);
      },
      
      decreaseSpeed: function() {
        this.baseDelay = Math.min(this.maxDelay, this.baseDelay + this.speedStep);
        console.log(`Speed decreased (delay: ${this.baseDelay}ms)`);
      },
      
      toggle: function() {
        if (this.running) {
          this.stop();
        } else {
          this.start();
        }
      }
    };
  
    // Find the canvas element
    const canvasElement = document.querySelector('canvas');
    
    if (!canvasElement) {
      console.error('No canvas element found on the page.');
      return;
    }
    
    console.log('Found canvas:', canvasElement);
  
    // Register control key listeners
    document.addEventListener('keydown', function(event) {
      // Don't trigger for repeated key events (key held down)
      if (event.repeat) return;
      
      switch (event.code) {
        case 'Home':
          window.upArrowSimulator.toggle();
          break;
        case 'PageUp':
          window.upArrowSimulator.increaseSpeed();
          break;
        case 'PageDown':
          window.upArrowSimulator.decreaseSpeed();
          break;
      }
    });
  
    // Function to create and dispatch a keyboard event to the canvas
    function simulateKeyPress(keyCode) {
      // Create keydown event
      const keydownEvent = new KeyboardEvent('keydown', {
        key: keyCode,
        code: keyCode,
        keyCode: getKeyCode(keyCode),
        which: getKeyCode(keyCode),
        bubbles: true,
        cancelable: true,
        composed: true
      });
      
      // Dispatch keydown to canvas
      canvasElement.dispatchEvent(keydownEvent);
      
      // Create a keyup event after a short delay
      setTimeout(() => {
        const keyupEvent = new KeyboardEvent('keyup', {
          key: keyCode,
          code: keyCode,
          keyCode: getKeyCode(keyCode),
          which: getKeyCode(keyCode),
          bubbles: true,
          cancelable: true,
          composed: true
        });
        canvasElement.dispatchEvent(keyupEvent);
      }, 10);
    }
  
    // Helper to get numerical key code from key name
    function getKeyCode(keyName) {
      const keyCodes = {
        'ArrowUp': 38,
        'Home': 36,
        'PageUp': 33,
        'PageDown': 34
      };
      return keyCodes[keyName] || 0;
    }
  
    // Function to get random delay based on current settings
    function getRandomDelay() {
      const variance = window.upArrowSimulator.randomVariance;
      const baseDelay = window.upArrowSimulator.baseDelay;
      return baseDelay + (Math.random() * variance * 2 - variance);
    }
  
    // Main function to run the sequence
    function runKeyPressSequence() {
      // Focus the canvas first
      canvasElement.focus();
      
      function pressUpArrow() {
        // Check if we should continue
        if (!window.upArrowSimulator.running) {
          return;
        }
        
        // Press the up arrow
        simulateKeyPress('ArrowUp');
        
        // Schedule next keypress with current delay + random variance
        setTimeout(pressUpArrow, getRandomDelay());
      }
      
      // Start the sequence
      pressUpArrow();
    }
  
    // Print usage instructions
    console.log(`
    Up Arrow simulator ready:
    - Press Home key to start/stop the simulation
    - Press Page Up to increase speed
    - Press Page Down to decrease speed
    - Current delay: ${window.upArrowSimulator.baseDelay}ms (lower = faster)
    
    You can also control via console:
    - window.upArrowSimulator.start()
    - window.upArrowSimulator.stop()
    - window.upArrowSimulator.increaseSpeed()
    - window.upArrowSimulator.decreaseSpeed()
    `);
  })();