class SerialReader {
  constructor(MidiConnector) {
    this.port = null;
    this.reader = null;
    this.isReading = false;
    this.buffer = "";
    this.readings = {}
    this.values_to_parse = []
    this.ui_elements = []
    this.previousKeys = new Set(Object.keys(this.readings));
    this.currentKeys = new Set(Object.keys(this.readings));

    this.all_items_added = false;
    this.MidiConnector = MidiConnector;
    this.MidiRelays = {}
  }
  async connect() {
    try {
      // Request a port
      this.port = await navigator.serial.requestPort();

      // Open the port
      await this.port.open({
        baudRate: 9600,
        dataBits: 8,
        stopBits: 1,
        parity: 'none'
      });

      this.startReading();
      return true;
    } catch (error) {
      console.error('Connection failed:', error);
      return false;
    }
  }

  async startReading() {
    this.isReading = true;

    while (this.port.readable && this.isReading) {
      this.reader = this.port.readable.getReader();

      try {
        while (true) {
          const { value, done } = await this.reader.read();
          if (done) break;

          // Convert received data to text
          const text = new TextDecoder().decode(value);
          this.buffer += text;
          this.handleData();
        }
      } catch (error) {
        console.error('Read error:', error);
      } finally {
        this.reader.releaseLock();
      }
    }
  }

  handleData() {
    // Process your serial data here
    // console.log('Raw data:', data);

    // Update UI

    // Look for complete lines (ending with newline)
    while (this.buffer.includes('\n')) {
      const newlineIndex = this.buffer.indexOf('\n');
      const line = this.buffer.substring(0, newlineIndex).trim();
      this.buffer = this.buffer.substring(newlineIndex + 1);

      if (line) {
        this.parseLine(line);
      }
    }

    // const output = document.getElementById('serial-output');
    // output.textContent = data;
    // output.scrollTop = output.scrollHeight;
  }

  parseLine(line) {
    // console.log('Raw line:', line);
    const values = line.split(":")
    // console.log(values);
    const key = values[0];
    const value = parseFloat(values[1])
    if (!isNaN(value)) {
      this.readings[key] = value
      this.currentKeys = new Set(Object.keys(this.readings));
      const new_keys = [...this.currentKeys].filter(key => !this.previousKeys.has(key));
      // const deletedKeys = [...this.previousKeys].filter(key => !this.currentKeys.has(key));
      if (new_keys.length > 0) {
        console.log("new keys added");
        this.values_to_parse.push(key);
        this.add_values_to_ui(key)
      } else if(this.all_items_added === false){
        console.log("all items added");

        // initialize all midi relays
        console.log(this.values_to_parse);

        this.add_midi_relays()

        this.all_items_added = true
      }
      this.previousKeys = this.currentKeys
    }
    this.update_ui()
    this.set_midi_relays_values()
    // if (this.readings.hasOwnProperty(key)) {
    // }else
    // Parse "d:123" format
    // console.log(this.readings);
    // if (line.startsWith('d:')) {
    //   const distanceValue = line.substring(2); // Get everything after "d:"
    //   const distance = parseFloat(distanceValue);

    //   if (!isNaN(distance)) {
    //     this.handleDistanceData(distance);
    //   } else {
    //     console.warn('Invalid distance value:', distanceValue);
    //   }
    // }
  }

  add_values_to_ui(key) {
    const element = document.createElement('div')
    element.classList.add('mappings')
    const pair = document.createElement('div')
    pair.classList.add('mapping')
    element.id = key
    const label = document.createElement('label')
    label.textContent = key + ": "
    const value = document.createElement('value')
    pair.appendChild(label)
    pair.appendChild(value)
    element.appendChild(pair)
    // create click element for midi connection




    const output = document.getElementById('serial-output');
    output.appendChild(element)


  }

  add_midi_relays(){
    if(this.all_items_added = true){
    this.values_to_parse.forEach(item => {
      this.MidiRelays[item] = new MidiRelay(item)
       this.MidiRelays[item].setMidiOutput(this.MidiConnector.selectedOutput)
    })
    console.log(this.MidiRelays);}
  }

  set_midi_relays_values(){
    Object.keys(this.readings).forEach(key => {
      const value = this.readings[key];
      const MidiRelay = this.MidiRelays[key]
      MidiRelay.setAllValues(value)
    })
  }

  update_ui() {
    Object.keys(this.readings).forEach(key => {
      const value = this.readings[key];
      const ui_element = document.getElementById(key)
      const ui_value = ui_element.querySelector("value")
      ui_value.textContent = value
    })
  }

  handleDistanceData(distance) {
    console.log(`Distance: ${distance} units`);

    sendControlChange(1, distance, 1)

    // Update UI
    const output = document.getElementById('serial-output');
    if (output) {
      output.innerHTML = `Distance: ${distance}`;
    }

    // You can also dispatch a custom event
    // this.dispatchEvent('distance', distance);
  }

  async disconnect() {
    this.isReading = false;

    if (this.reader) {
      await this.reader.cancel();
    }

    if (this.port) {
      await this.port.close();
    }
  }

  async writeData(data) {
    if (!this.port?.writable) return;

    const writer = this.port.writable.getWriter();
    const encoder = new TextEncoder();
    await writer.write(encoder.encode(data));
    writer.releaseLock();
  }
}

// Usage
const serialReader = new SerialReader(mc);

document.getElementById('connect-btn').addEventListener('click', async () => {
  await serialReader.connect();
  // mr.setMidiOutput(mc.selectedOutput)
});

document.getElementById('disconnect-btn').addEventListener('click', async () => {
  await serialReader.disconnect();
});