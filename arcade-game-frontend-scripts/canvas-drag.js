// Canvas Corner Drag Simulator - Modified for Block Game
// Performs drag motions from center to bottom corners based on key presses
// Controls: Left (drag left), Right (drag right), Up (auto alternate), Home/End (start/stop auto mode)
// Paste this into Chrome developer console

(function() {
    // Create a global control object
    window.dragSimulator = {
      running: false,
      autoMode: false,
      dragInterval: 3000,      // Time between auto drags (ms)
      dragDuration: 300,       // How long each drag takes (ms)
      lastWasLeft: false,      // Tracks which corner was last used
      
      // Control methods
      start: function() {
        if (!this.running) {
          this.running = true;
          this.autoMode = true;
          console.log('Starting automatic corner drag sequence');
          runDragSequence();
        } else {
          console.log('Drag sequence already running');
        }
      },
      
      stop: function() {
        this.running = false;
        this.autoMode = false;
        console.log('Drag sequence stopped');
      },
      
      dragLeft: function() {
        if (!this.running) {
          console.log('Performing single left drag');
          this.running = true;
          this.autoMode = false;
          this.lastWasLeft = true;
          runDragSequence();
        }
      },
      
      dragRight: function() {
        if (!this.running) {
          console.log('Performing single right drag');
          this.running = true;
          this.autoMode = false;
          this.lastWasLeft = false;
          runDragSequence();
        }
      },
      
      toggleAutoMode: function() {
        if (!this.running) {
          this.running = true;
          this.autoMode = true;
          console.log('Starting auto-alternating drag sequence');
          runDragSequence();
        } else if (!this.autoMode) {
          this.autoMode = true;
          console.log('Switching to auto-alternating mode');
        }
      },
      
      // Settings methods
      setDragInterval: function(ms) {
        this.dragInterval = Math.max(500, ms);
        console.log(`Drag interval set to ${this.dragInterval}ms`);
      },
      
      setDragDuration: function(ms) {
        this.dragDuration = Math.max(100, Math.min(2000, ms));
        console.log(`Drag duration set to ${this.dragDuration}ms`);
      }
    };
  
    // Find the canvas element
    const canvasElement = document.querySelector('canvas');
    
    if (!canvasElement) {
      console.error('No canvas element found on the page. Script cannot run.');
      return;
    }
    
    console.log('Found canvas:', canvasElement);
  
    // Register keyboard controls
    document.addEventListener('keydown', function(event) {
      // Ignore if key is held down
      if (event.repeat) return;
      
      // Don't process if key is pressed within a form input
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return;
      
      switch (event.code) {
        case 'ArrowLeft':
          window.dragSimulator.dragLeft();
          break;
        case 'ArrowRight':
          window.dragSimulator.dragRight();
          break;
        case 'ArrowUp':
          window.dragSimulator.toggleAutoMode();
          break;
        case 'Home':
          window.dragSimulator.start();
          break;
        case 'End':
          window.dragSimulator.stop();
          break;
      }
    });
  
    // Auto-start the script when loaded
    setTimeout(() => {
      window.dragSimulator.start();
    }, 500);
  
    // Function to get canvas position relative to viewport
    function getCanvasPosition() {
      const rect = canvasElement.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        centerX: rect.left + rect.width / 2,
        centerY: rect.top + rect.height / 2,
        bottomLeft: {
          x: rect.left + rect.width * 0.2,  // 20% from left edge
          y: rect.top + rect.height - 20    // 20px from bottom
        },
        bottomRight: {
          x: rect.left + rect.width * 0.8,  // 80% from left edge (20% from right)
          y: rect.top + rect.height - 20    // 20px from bottom
        }
      };
    }
  
    // Function to simulate mouse events on canvas
    function simulateMouseEvent(eventType, x, y, button = 0) {
      const event = new MouseEvent(eventType, {
        bubbles: true,
        cancelable: true,
        view: window,
        detail: 1,
        screenX: x,
        screenY: y,
        clientX: x,
        clientY: y,
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
        metaKey: false,
        button: button,
        buttons: button ? 1 : 0,
        relatedTarget: null
      });
      
      canvasElement.dispatchEvent(event);
      return event;
    }
  
    // Function to simulate a smooth drag motion
    function simulateDrag(startX, startY, endX, endY, duration) {
      return new Promise(resolve => {
        // Calculate how many steps to make the drag look smooth
        const steps = Math.max(10, Math.min(50, Math.floor(duration / 10)));
        const stepDelay = duration / steps;
        let currentStep = 0;
        
        // Start the drag
        simulateMouseEvent('mousedown', startX, startY, 0);
        
        // Create the drag interval
        const dragInterval = setInterval(() => {
          currentStep++;
          
          // Calculate current position
          const ratio = currentStep / steps;
          const currentX = startX + (endX - startX) * ratio;
          const currentY = startY + (endY - startY) * ratio;
          
          // Send mousemove event
          simulateMouseEvent('mousemove', currentX, currentY, 0);
          
          // If we've reached the end, complete the drag
          if (currentStep >= steps) {
            clearInterval(dragInterval);
            simulateMouseEvent('mouseup', endX, endY, 0);
            resolve();
          }
        }, stepDelay);
      });
    }
  
    // Main function to run the drag sequence
    async function runDragSequence() {
      try {
        // Get current canvas position
        const canvasPos = getCanvasPosition();
        
        // Determine which corner to drag to
        let targetCorner;
        
        if (window.dragSimulator.autoMode) {
          // Alternate between bottom-left and bottom-right in auto mode
          if (window.dragSimulator.lastWasLeft) {
            targetCorner = canvasPos.bottomRight;
            window.dragSimulator.lastWasLeft = false;
            console.log('Auto-dragging to bottom-right corner');
          } else {
            targetCorner = canvasPos.bottomLeft;
            window.dragSimulator.lastWasLeft = true;
            console.log('Auto-dragging to bottom-left corner');
          }
        } else {
          // Use the manually selected corner
          if (window.dragSimulator.lastWasLeft) {
            targetCorner = canvasPos.bottomLeft;
            console.log('Dragging to bottom-left corner');
          } else {
            targetCorner = canvasPos.bottomRight;
            console.log('Dragging to bottom-right corner');
          }
        }
        
        // Perform the drag
        await simulateDrag(
          canvasPos.centerX, 
          canvasPos.centerY, 
          targetCorner.x, 
          targetCorner.y, 
          window.dragSimulator.dragDuration
        );
        
        // If in auto mode and still running, schedule the next drag
        if (window.dragSimulator.running && window.dragSimulator.autoMode) {
          setTimeout(runDragSequence, window.dragSimulator.dragInterval - window.dragSimulator.dragDuration);
        } else {
          // Single drag complete, set running to false
          window.dragSimulator.running = false;
        }
      } catch (error) {
        console.error('Error in drag sequence:', error);
        window.dragSimulator.running = false;
      }
    }
  
    // Print usage instructions
    console.log(`
  === Block Game Paddle Control ===
  
  This script automatically moves the paddle with drag motions.
  AUTO-STARTING in 500ms...
  
  CONTROLS:
  - Left Arrow: Single drag to left side
  - Right Arrow: Single drag to right side
  - Up Arrow: Toggle auto-alternating mode
  - Home key: Start auto-alternating mode
  - End key: Stop all drag operations
  
  CONSOLE COMMANDS:
  - window.dragSimulator.start() - Start auto sequence
  - window.dragSimulator.stop() - Stop all operations
  - window.dragSimulator.dragLeft() - Perform single left drag
  - window.dragSimulator.dragRight() - Perform single right drag
  - window.dragSimulator.setDragInterval(3000) - Set time between auto drags (ms)
  - window.dragSimulator.setDragDuration(300) - Set how long each drag takes (ms)
  
  INITIAL SETTINGS:
  - Drag interval: ${window.dragSimulator.dragInterval}ms (3 seconds)
  - Drag duration: ${window.dragSimulator.dragDuration}ms
    `);
  })();