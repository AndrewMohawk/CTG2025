// Space-Up Sequence followed by repeated Up arrows
// Press End key to execute the sequence
// Paste this into Chrome developer console

(function() {
    // Create a global control object with all configurable settings
    window.keySequencer = {
      // Stage 1: Space-Up sequence
      spacePressTime: 178,      // How long Space key is held down (ms)
      delayAfterSpace: 490,     // Delay between Space release and Up press (ms)
      upPressTime: 100,         // How long first Up key is held down (ms)
      
      // Stage 2: Repeated Up presses
      waitBeforeRepeats: 1480,  // Wait time before starting repeated Up presses (ms)
      repeatUpDelay: 35,       // Delay between repeated Up arrow presses (ms)
      repeatUpPressTime: 60,    // How long each repeated Up key is held down (ms)
      repeatUpCount: 500,        // Number of times to repeat the Up key (0 = unlimited)
      
      isRunning: false,         // Tracks if sequence is currently running
      stopRequested: false,     // Flag to stop an ongoing sequence
      
      // Adjustment step sizes
      timeStep: 10,             // Default step size for adjustments (ms)
      
      // Control methods
      execute: function() {
        if (this.isRunning) {
          this.stopRequested = true;
          console.log('Stopping current sequence...');
          return;
        }
        
        console.log('Executing sequence');
        this.logCurrentSettings();
        this.isRunning = true;
        this.stopRequested = false;
        runKeySequence();
      },
      
      // Setting adjustment methods for Stage 1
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
        console.log(`First Up press time: ${this.upPressTime}ms`);
      },
      
      decreaseUpPressTime: function() {
        this.upPressTime = Math.max(10, this.upPressTime - this.timeStep);
        console.log(`First Up press time: ${this.upPressTime}ms`);
      },
      
      // Setting adjustment methods for Stage 2
      increaseWaitBeforeRepeats: function() {
        this.waitBeforeRepeats += this.timeStep * 10;
        console.log(`Wait before repeats: ${this.waitBeforeRepeats}ms`);
      },
      
      decreaseWaitBeforeRepeats: function() {
        this.waitBeforeRepeats = Math.max(0, this.waitBeforeRepeats - this.timeStep * 10);
        console.log(`Wait before repeats: ${this.waitBeforeRepeats}ms`);
      },
      
      increaseRepeatUpDelay: function() {
        this.repeatUpDelay += this.timeStep;
        console.log(`Repeat Up delay: ${this.repeatUpDelay}ms`);
      },
      
      decreaseRepeatUpDelay: function() {
        this.repeatUpDelay = Math.max(10, this.repeatUpDelay - this.timeStep);
        console.log(`Repeat Up delay: ${this.repeatUpDelay}ms`);
      },
      
      increaseRepeatUpCount: function() {
        if (this.repeatUpCount === 0) {
          this.repeatUpCount = 1;
        } else {
          this.repeatUpCount += 1;
        }
        console.log(`Repeat Up count: ${this.repeatUpCount === 0 ? 'unlimited' : this.repeatUpCount}`);
      },
      
      decreaseRepeatUpCount: function() {
        if (this.repeatUpCount <= 1) {
          this.repeatUpCount = 0;
          console.log(`Repeat Up count: unlimited`);
        } else {
          this.repeatUpCount -= 1;
          console.log(`Repeat Up count: ${this.repeatUpCount}`);
        }
      },
      
      // Direct setting methods for Stage 1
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
        console.log(`First Up press time set to ${this.upPressTime}ms`);
      },
      
      // Direct setting methods for Stage 2
      setCycleDelay: function(ms) {
        this.waitBeforeRepeats = Math.max(0, ms);
        console.log(`Cycle delay set to ${ms}ms (mapped to waitBeforeRepeats)`);
      },
      
      // For backward compatibility
      setWaitBeforeRepeats: function(ms) {
        this.waitBeforeRepeats = Math.max(0, ms);
        console.log(`Wait before repeats set to ${this.waitBeforeRepeats}ms`);
      },
      
      setRepeatUpDelay: function(ms) {
        this.repeatUpDelay = Math.max(10, ms);
        console.log(`Repeat Up delay set to ${this.repeatUpDelay}ms`);
      },
      
      setRepeatUpCount: function(count) {
        this.repeatUpCount = count;
        console.log(`Repeat Up count set to ${count === 0 ? 'unlimited' : count}`);
      },
      logCurrentSettings: function() {
        console.log(`
  Current Settings:
  -- Stage 1: Space-Up Sequence --
  - Space press time: ${this.spacePressTime}ms
  - Delay after Space: ${this.delayAfterSpace}ms
  - First Up press time: ${this.upPressTime}ms
  
  -- Stage 2: Repeated Up Presses --
  - Wait before repeats: ${this.waitBeforeRepeats}ms
  - Delay between repeated Up presses: ${this.repeatUpDelay}ms
  - Repeated Up press count: ${this.repeatUpCount === 0 ? 'unlimited' : this.repeatUpCount}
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
        // Execute sequence
        case 'End':
          window.keySequencer.execute();
          break;
          
        // Stage 1: Space-Up sequence settings
        case 'Digit1':
          window.keySequencer.decreaseSpacePressTime();
          break;
        case 'Digit2':
          window.keySequencer.increaseSpacePressTime();
          break;
        case 'Digit3':
          window.keySequencer.decreaseDelayAfterSpace();
          break;
        case 'Digit4':
          window.keySequencer.increaseDelayAfterSpace();
          break;
        case 'Digit5':
          window.keySequencer.decreaseUpPressTime();
          break;
        case 'Digit6':
          window.keySequencer.increaseUpPressTime();
          break;
          
        // Stage 2: Repeated Up settings
        case 'Digit7':
          window.keySequencer.decreaseWaitBeforeRepeats();
          break;
        case 'Digit8':
          window.keySequencer.increaseWaitBeforeRepeats();
          break;
        case 'Digit9':
          window.keySequencer.decreaseRepeatUpDelay();
          break;
        case 'Digit0':
          window.keySequencer.increaseRepeatUpDelay();
          break;
        case 'Minus':
          window.keySequencer.decreaseRepeatUpCount();
          break;
        case 'Equal':
          window.keySequencer.increaseRepeatUpCount();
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
      
      try {
        // Stage 1: Space-Up sequence
        console.log('Stage 1: Space-Up sequence');
        
        // Step 1: Press Space
        await simulateKeyPress('Space', window.keySequencer.spacePressTime);
        
        // Check if we should stop
        if (window.keySequencer.stopRequested) throw new Error('Sequence stopped');
        
        // Step 2: Wait for the delay between Space and Up
        await new Promise(resolve => setTimeout(resolve, window.keySequencer.delayAfterSpace));
        
        // Check if we should stop
        if (window.keySequencer.stopRequested) throw new Error('Sequence stopped');
        
        // Step 3: Press Up
        await simulateKeyPress('ArrowUp', window.keySequencer.upPressTime);
        
        // Check if we should stop
        if (window.keySequencer.stopRequested) throw new Error('Sequence stopped');
        
        // Wait before starting repeated Up presses
        console.log(`Waiting ${window.keySequencer.waitBeforeRepeats}ms before repeats...`);
        await new Promise(resolve => setTimeout(resolve, window.keySequencer.waitBeforeRepeats));
        
        // Check if we should stop
        if (window.keySequencer.stopRequested) throw new Error('Sequence stopped');
        
        // Stage 2: Repeated Up presses
        console.log('Stage 2: Repeated Up presses');
        
        // If count is 0, repeat indefinitely until stopped
        if (window.keySequencer.repeatUpCount === 0) {
          let count = 0;
          while (!window.keySequencer.stopRequested) {
            for (let i = 0; i < 3; i++) {
            await simulateKeyPress('ArrowUp', 50);
            }
            count++;
            
            if (count % 10 === 0) {
              console.log(`Sent ${count} repeated Up presses...`);
            }
            
            // Wait between repeated Up presses
            await new Promise(resolve => setTimeout(resolve, window.keySequencer.repeatUpDelay));
          }
        } 
        // Otherwise, repeat the specified number of times
        else {
          for (let i = 0; i < window.keySequencer.repeatUpCount; i++) {
            // Check if we should stop
            if (window.keySequencer.stopRequested) break;
            
            await simulateKeyPress('ArrowUp', window.keySequencer.repeatUpPressTime);
            
            // Don't wait after the last press
            if (i < window.keySequencer.repeatUpCount - 1) {
              // Wait between repeated Up presses
              await new Promise(resolve => 
                setTimeout(resolve, window.keySequencer.repeatUpDelay)
              );
            }
          }
        }
        
        console.log('Sequence completed');
      } catch (error) {
        console.log(error.message);
      } finally {
        window.keySequencer.isRunning = false;
        window.keySequencer.stopRequested = false;
      }
    }
  
    // Print usage instructions
    console.log(`
  === Space-Up Sequence + Repeated Up Arrows ===
  
  This script:
  1. Presses Space, waits, then presses Up
  2. Waits for configurable time
  3. Presses Up arrow repeatedly at configurable interval
  
  CONTROLS:
  - End key: Execute/Stop the sequence
  
  -- Stage 1: Space-Up Sequence Controls --
  - 1/2: Decrease/Increase Space press time
  - 3/4: Decrease/Increase delay after Space
  - 5/6: Decrease/Increase first Up press time
  
  -- Stage 2: Repeated Up Controls --
  - 7/8: Decrease/Increase wait before repeats
  - 9/0: Decrease/Increase delay between repeated Up presses
  - -/=: Decrease/Increase repeat count (0 = unlimited)
  
  CONSOLE COMMANDS:
  - Execute: window.keySequencer.execute()
  - View settings: window.keySequencer.logCurrentSettings()
  
  INITIAL SETTINGS:
  -- Stage 1 --
  - Space press time: ${window.keySequencer.spacePressTime}ms
  - Delay after Space: ${window.keySequencer.delayAfterSpace}ms
  - First Up press time: ${window.keySequencer.upPressTime}ms
  
  -- Stage 2 --
  - Wait before repeats: ${window.keySequencer.waitBeforeRepeats}ms (2 seconds)
  - Delay between repeated Up presses: ${window.keySequencer.repeatUpDelay}ms
  - Repeat count: ${window.keySequencer.repeatUpCount === 0 ? 'unlimited' : window.keySequencer.repeatUpCount}
    `);
  })();
  window.keySequencer.execute()