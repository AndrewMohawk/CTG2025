// Customizable Space-then-Up Key Sequence
// Control timing of Space press, delay, and Up arrow press
// Paste this into Chrome developer console

(function() {
    // Create a global control object with all configurable settings
    window.keySequencer = {
      running: false,
      
      // Configurable timings
      spacePressTime: 180,      // How long Space key is held down (ms)
      delayAfterSpace: 500,     // Delay between Space release and Up press (ms)
      upPressTime: 100,         // How long Up key is held down (ms)
      cycleDelay: 1000,         // Delay before repeating the sequence (ms)
      
      // Adjustment step sizes
      timeStep: 10,             // Default step size for adjustments (ms)
      
      // Control methods
      start: function() {
        if (!this.running) {
          this.running = true;
          console.log('Starting key sequence');
          this.logCurrentSettings();
          runKeySequence();
        } else {
          console.log('Sequence already running');
        }
      },
      
      stop: function() {
        this.running = false;
        console.log('Key sequence stopped');
      },
      
      toggle: function() {
        if (this.running) {
          this.stop();
        } else {
          this.start();
        }
      },
      
      // Setting adjustment methods
      increaseSpacePressTime: function() {
        this.spacePressTime += this.timeStep;
        console.log(`Space press time: ${this.spacePressTime}ms`);
      },
      
      decreaseSpacePressTime: function() {
        this.spacePressTime = Math.max(10, this.spacePressTime - this.timeStep);
        console.log(`Space press time: ${this.spacePressTime}ms`);
      },
      
      increaseDelayAfterSpace: function() {
        this.delayAfterSpace += this.timeStep;
        console.log(`Delay after Space: ${this.delayAfterSpace}ms`);
      },
      
      decreaseDelayAfterSpace: function() {
        this.delayAfterSpace = Math.max(0, this.delayAfterSpace - this.timeStep);
        console.log(`Delay after Space: ${this.delayAfterSpace}ms`);
      },
      
      increaseUpPressTime: function() {
        this.upPressTime += this.timeStep;
        console.log(`Up press time: ${this.upPressTime}ms`);
      },
      
      decreaseUpPressTime: function() {
        this.upPressTime = Math.max(10, this.upPressTime - this.timeStep);
        console.log(`Up press time: ${this.upPressTime}ms`);
      },
      
      increaseCycleDelay: function() {
        this.cycleDelay += this.timeStep * 5;
        console.log(`Cycle delay: ${this.cycleDelay}ms`);
      },
      
      decreaseCycleDelay: function() {
        this.cycleDelay = Math.max(100, this.cycleDelay - this.timeStep * 5);
        console.log(`Cycle delay: ${this.cycleDelay}ms`);
      },
      
      // Direct setting methods
      setSpacePressTime: function(ms) {
        this.spacePressTime = Math.max(10, ms);
        console.log(`Space press time set to ${this.spacePressTime}ms`);
      },
      
      setDelayAfterSpace: function(ms) {
        this.delayAfterSpace = Math.max(0, ms);
        console.log(`Delay after Space set to ${this.delayAfterSpace}ms`);
      },
      
      setUpPressTime: function(ms) {
        this.upPressTime = Math.max(10, ms);
        console.log(`Up press time set to ${this.upPressTime}ms`);
      },
      
      setCycleDelay: function(ms) {
        this.cycleDelay = Math.max(100, ms);
        console.log(`Cycle delay set to ${this.cycleDelay}ms`);
      },
      
      // Utility methods
      logCurrentSettings: function() {
        console.log(`
  Current Settings:
  - Space press time: ${this.spacePressTime}ms
  - Delay after Space: ${this.delayAfterSpace}ms
  - Up press time: ${this.upPressTime}ms
  - Cycle delay: ${this.cycleDelay}ms
        `);
      }
    };
  
    // Find the canvas element (or use document as fallback)
    const targetElement = document.querySelector('canvas') || document;
    
    if (targetElement !== document) {
      console.log('Found canvas element for key events');
    } else {
      console.log('No canvas found, using document for key events');
    }
  
    // Register keyboard shortcut controls
    document.addEventListener('keydown', function(event) {
      // Ignore if it's a repeat keydown event (key being held)
      if (event.repeat) return;
      
      // Don't process if key is pressed within a form input
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return;
      
      switch (event.code) {
        // Start/Stop
        case 'End':
          window.keySequencer.toggle();
          break;
          
        // Space press time
        case 'Digit1':
          window.keySequencer.decreaseSpacePressTime();
          break;
        case 'Digit2':
          window.keySequencer.increaseSpacePressTime();
          break;
          
        // Delay after Space
        case 'Digit3':
          window.keySequencer.decreaseDelayAfterSpace();
          break;
        case 'Digit4':
          window.keySequencer.increaseDelayAfterSpace();
          break;
          
        // Up press time
        case 'Digit5':
          window.keySequencer.decreaseUpPressTime();
          break;
        case 'Digit6':
          window.keySequencer.increaseUpPressTime();
          break;
          
        // Cycle delay
        case 'Digit7':
          window.keySequencer.decreaseCycleDelay();
          break;
        case 'Digit8':
          window.keySequencer.increaseCycleDelay();
          break;
      }
    });
  
    // Function to create and dispatch a keyboard event
    function simulateKeyPress(keyCode, duration) {
      // Get key values based on key code
      const keyValue = keyCode === 'Space' ? ' ' : 
                      keyCode === 'ArrowUp' ? 'ArrowUp' : 
                      keyCode;
      
      const keyCodeValue = keyCode === 'Space' ? 32 : 
                          keyCode === 'ArrowUp' ? 38 : 0;
      
      // Create keydown event
      const keydownEvent = new KeyboardEvent('keydown', {
        key: keyValue,
        code: keyCode,
        keyCode: keyCodeValue,
        which: keyCodeValue,
        bubbles: true,
        cancelable: true,
        composed: true
      });
      
      // Dispatch keydown to target element
      targetElement.dispatchEvent(keydownEvent);
      console.log(`Pressed: ${keyCode}`);
      
      // Schedule keyup event after the specified duration
      return new Promise(resolve => {
        setTimeout(() => {
          const keyupEvent = new KeyboardEvent('keyup', {
            key: keyValue,
            code: keyCode,
            keyCode: keyCodeValue,
            which: keyCodeValue,
            bubbles: true,
            cancelable: true,
            composed: true
          });
          targetElement.dispatchEvent(keyupEvent);
          console.log(`Released: ${keyCode}`);
          resolve();
        }, duration);
      });
    }
  
    // Main function to run the key sequence
    async function runKeySequence() {
      // Focus the target element if it's a canvas
      if (targetElement !== document) {
        targetElement.focus();
      }
      
      async function runCycle() {
        // Check if we should continue
        if (!window.keySequencer.running) {
          return;
        }
        
        // Step 1: Press Space
        await simulateKeyPress('Space', window.keySequencer.spacePressTime);
        
        // Step 2: Wait for the delay between Space and Up
        await new Promise(resolve => setTimeout(resolve, window.keySequencer.delayAfterSpace));
        
        // Step 3: Press Up
        await simulateKeyPress('ArrowUp', window.keySequencer.upPressTime);
        
        // Step 4: Wait for cycle delay before repeating
        setTimeout(runCycle, window.keySequencer.cycleDelay);
      }
      
      // Start the sequence
      runCycle();
    }
  
    // Print usage instructions
    console.log(`
  === Customizable Space-Up Key Sequence ===
  
  This script presses Space, waits, then presses Up, and repeats.
  
  CONTROLS:
  - End key: Start/stop the sequence
  
  Adjust Space press time:
  - 1: Decrease, 2: Increase
  
  Adjust delay after Space:
  - 3: Decrease, 4: Increase
  
  Adjust Up press time:
  - 5: Decrease, 6: Increase
  
  Adjust cycle delay:
  - 7: Decrease, 8: Increase
  
  CONSOLE COMMANDS:
  - View settings: window.keySequencer.logCurrentSettings()
  - Start: window.keySequencer.start()
  - Stop: window.keySequencer.stop()
  
  Precise Settings:
  - window.keySequencer.setSpacePressTime(100)
  - window.keySequencer.setDelayAfterSpace(500)
  - window.keySequencer.setUpPressTime(100)
  - window.keySequencer.setCycleDelay(1000)
  
  INITIAL SETTINGS:
  - Space press time: 100ms
  - Delay after Space: 500ms
  - Up press time: 100ms
  - Cycle delay: 1000ms
    `);
  })();


  window.keySequencer.setSpacePressTime(175)
  window.keySequencer.setDelayAfterSpace(490)
  window.keySequencer.setUpPressTime(100)
  window.keySequencer.setCycleDelay(1000)