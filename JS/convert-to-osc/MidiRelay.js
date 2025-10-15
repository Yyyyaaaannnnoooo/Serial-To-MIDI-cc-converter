class MidiRelay {
  constructor(id) {
    this.midiOutput = null;
    this.connections = [];
    this.midi_relay_ui = document.querySelector(".midi-connectors")
    this.createUI();
    this.value = 0;
    this.id = id
  }

  setMidiOutput(midiOutput){
    this.midiOutput = midiOutput
  }

  // setValue(value){
  //   this.value = value;
  // }

  createUI() {
    console.log("create ui");
    // Create main container
    this.container = document.createElement('div');
    this.container.className = 'midi-cc-connector';
    
    // Create header
    const header = document.createElement('div');
    header.className = 'midi-cc-header';
    header.textContent = 'MIDI CC Connection for: ' + id;
    this.container.appendChild(header);

    // Create connections container
    this.connectionsContainer = document.createElement('div');
    this.connectionsContainer.className = 'midi-cc-connections';
    this.container.appendChild(this.connectionsContainer);

    // Create add button
    this.addButton = document.createElement('button');
    this.addButton.className = 'midi-cc-add-btn';
    this.addButton.textContent = '+';
    this.addButton.addEventListener('click', () => this.addConnection());
    this.container.appendChild(this.addButton);

    // Add some basic styling
    // this.addStyles();

    this.midi_relay_ui.appendChild(this.container)

  }

  addConnection(cc = 1, channel = 1, value = 0) {
    const connection = {
      id: Date.now() + Math.random(),
      cc: cc,
      channel: channel,
      value: value,
      element: null
    };

    this.connections.push(connection);
    this.createConnectionUI(connection);
    return connection;
  }

  createConnectionUI(connection) {
    const connectionElement = document.createElement('div');
    connectionElement.className = 'midi-cc-connection';
    
    // CC Select
    const ccSelect = document.createElement('select');
    ccSelect.className = 'midi-cc-select';
    for (let i = 0; i < 128; i++) {
      const option = document.createElement('option');
      option.value = i;
      option.textContent = `CC ${i}`;
      if (i === connection.cc) option.selected = true;
      ccSelect.appendChild(option);
    }
    ccSelect.addEventListener('change', (e) => {
      connection.cc = parseInt(e.target.value);
    });

    // Channel Select
    const channelSelect = document.createElement('select');
    channelSelect.className = 'midi-channel-select';
    for (let i = 1; i <= 16; i++) {
      const option = document.createElement('option');
      option.value = i;
      option.textContent = `Ch ${i}`;
      if (i === connection.channel) option.selected = true;
      channelSelect.appendChild(option);
    }
    channelSelect.addEventListener('change', (e) => {
      connection.channel = parseInt(e.target.value);
    });

    // Value Slider
    const valueSlider = document.createElement('input');
    valueSlider.type = 'range';
    valueSlider.min = 0;
    valueSlider.max = 127;
    valueSlider.value = connection.value;
    valueSlider.className = 'midi-cc-slider';
    valueSlider.addEventListener('input', (e) => {
      connection.value = parseInt(e.target.value);
      this.sendCC(connection);
    });

    // Value Display
    const valueDisplay = document.createElement('span');
    valueDisplay.className = 'midi-cc-value';
    valueDisplay.textContent = connection.value;
    
    valueSlider.addEventListener('input', (e) => {
      valueDisplay.textContent = e.target.value;
    });

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'midi-cc-remove-btn';
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      this.removeConnection(connection.id);
    });

    // Assemble UI
    connectionElement.appendChild(ccSelect);
    connectionElement.appendChild(channelSelect);
    connectionElement.appendChild(valueSlider);
    connectionElement.appendChild(valueDisplay);
    connectionElement.appendChild(removeBtn);

    this.connectionsContainer.appendChild(connectionElement);
    connection.element = connectionElement;
  }

  removeConnection(id) {
    const index = this.connections.findIndex(conn => conn.id === id);
    if (index !== -1) {
      const connection = this.connections[index];
      if (connection.element && connection.element.parentNode) {
        connection.element.parentNode.removeChild(connection.element);
      }
      this.connections.splice(index, 1);
    }
  }

  sendCC(connection) {
    if (!this.midiOutput) {
      console.warn('No MIDI output available');
      return;
    }

    try {
      // MIDI CC message: [0xB0 + channel-1, cc, value]
      const statusByte = 0xB0 + (connection.channel - 1);
      const data = [statusByte, connection.cc, connection.value];
      
      this.midiOutput.send(data);
    } catch (error) {
      console.error('Error sending MIDI CC:', error);
    }
  }

  setValue(connectionId, value) {
    const connection = this.connections.find(conn => conn.id === connectionId);
    if (connection) {
      connection.value = Math.max(0, Math.min(127, value));
      
      // Update UI if it exists
      const slider = connection.element?.querySelector('.midi-cc-slider');
      const display = connection.element?.querySelector('.midi-cc-value');
      
      if (slider) slider.value = connection.value;
      if (display) display.textContent = connection.value;
      
      this.sendCC(connection);
    }
  }

  getUI() {
    return this.container;
  }

  // addStyles() {
  //   if (document.querySelector('#midi-cc-connector-styles')) return;

  //   const styles = `
      
  //   `;

  //   const styleSheet = document.createElement('style');
  //   styleSheet.id = 'midi-cc-connector-styles';
  //   styleSheet.textContent = styles;
  //   document.head.appendChild(styleSheet);
  // }

  // Utility method to set all connections to a specific value
  setAllValues(value) {
    this.connections.forEach(connection => {
      this.setValue(connection.id, value);
    });
  }

  // Get all current connections
  getConnections() {
    return this.connections.map(conn => ({
      id: conn.id,
      cc: conn.cc,
      channel: conn.channel,
      value: conn.value
    }));
  }

  // Load connections from saved data
  loadConnections(connectionsData) {
    // Clear existing connections
    this.connections.forEach(conn => this.removeConnection(conn.id));
    
    // Add new connections
    connectionsData.forEach(data => {
      this.addConnection(data.cc, data.channel, data.value);
    });
  }
}

// Usage example:
// const connector = new MidiCCConnector(MIDIConnector.selectedOutput);
// document.body.appendChild(connector.getUI());