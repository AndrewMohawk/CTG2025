// Script to simulate rapid keypresses on canvas until manually stopped
// Paste this into Chrome developer console

(function() {
    // Create a global control object
    window.keypressSimulator = {
      running: false,
      stopKey: 'Escape', // Key to press to stop the simulation
      start: function() {
        if (!this.running) {
          this.running = true;
          console.log('Starting keypress sequence...');
          runKeyPressSequence();
        } else {
          console.log('Keypress sequence already running');
        }
      },
      stop: function() {
        this.running = false;
        console.log('Keypress sequence stopped');
      },
      setStopKey: function(key) {
        this.stopKey = key;
        console.log(`Stop key set to: ${key}`);
      }
    };
  
    // Configuration
    const config = {
      primaryKey: 'ArrowUp',    // Main key to press
      sideKeys: ['ArrowLeft', 'ArrowRight'],  // Occasional side keys
      sideKeyChance: 0.4,      // Probability (1 in 3) of pressing a side key
      actionKeys: ['KeyQ', 'KeyE'],  // Action keys that might be occasionally pressed
      actionKeyChance: 0.2,    // Probability of pressing an action key
      baseDelay: 80,            // Base delay in milliseconds
      randomVariance: 40,       // Random variance in timing (+/- this amount)
      iterationDelay: 5         // Milliseconds between keypresses in a sequence
    };
  
    // Find the canvas element
    const canvasElement = document.querySelector('canvas');
    
    if (!canvasElement) {
      console.error('No canvas element found on the page.');
      return;
    }
    
    console.log('Found canvas:', canvasElement);
  
    // Listen for the stop key on the document
    document.addEventListener('keydown', function(event) {
      if (event.key === window.keypressSimulator.stopKey) {
        window.keypressSimulator.stop();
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
        'ArrowDown': 40,
        'ArrowLeft': 37,
        'ArrowRight': 39,
        'Escape': 27,
        'KeyQ': 81,
        'KeyE': 69
      };
      return keyCodes[keyName] || 0;
    }
  
    // Function to get random delay based on config
    function getRandomDelay() {
      return config.baseDelay + (Math.random() * config.randomVariance * 2 - config.randomVariance);
    }
  
    // Main function to run the sequence
    function runKeyPressSequence() {
      // Focus the canvas first
      canvasElement.focus();
      
      function pressNextKey() {
        // Check if we should continue
        if (!window.keypressSimulator.running) {
          return;
        }
        
        // Randomly decide what type of key combination to press
        const random = Math.random();
        
        // Check if we should press an action key (Q or E)
        if (random < config.actionKeyChance) {
          // Pick random action key
          const actionKey = config.actionKeys[Math.floor(Math.random() * config.actionKeys.length)];
          simulateKeyPress(actionKey);
          
          // Short delay before pressing the main key
          setTimeout(() => {
            if (window.keypressSimulator.running) {
              simulateKeyPress(config.primaryKey);
              
              // Schedule next keypress with random delay
              setTimeout(pressNextKey, getRandomDelay());
            }
          }, config.iterationDelay);
        }
        // Check if we should press a side key
        else if (random < config.actionKeyChance + config.sideKeyChance) {
          // Pick random side key
          const sideKey = config.sideKeys[Math.floor(Math.random() * config.sideKeys.length)];
          simulateKeyPress(sideKey);
          
          // Short delay before pressing the main key
          setTimeout(() => {
            if (window.keypressSimulator.running) {
              simulateKeyPress(config.primaryKey);
              
              // Schedule next keypress with random delay
              setTimeout(pressNextKey, getRandomDelay());
            }
          }, config.iterationDelay);
        } else {
          // Just press the main key
          simulateKeyPress(config.primaryKey);
          
          // Schedule next keypress with random delay
          setTimeout(pressNextKey, getRandomDelay());
        }
      }
      
      // Start the sequence
      pressNextKey();
    }
  
    // Start automatically
    window.keypressSimulator.start();
  
    // Print usage instructions
    console.log(`
    Keypress simulator is running. To control it:
    - Press the ${window.keypressSimulator.stopKey} key to stop
    - Call window.keypressSimulator.stop() to stop
    - Call window.keypressSimulator.start() to restart
    - Call window.keypressSimulator.setStopKey('KeyQ') to change stop key (use any key like 'KeyQ', 'Space', etc.)
    `);
  })();