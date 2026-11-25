# 🎓 Edge AI Smart EV Charging Station & Grid Optimizer
## Examiner Viva Voce & Technical Defense Q&A Guide

> [!NOTE]
> This guide is prepared specifically for your **Emertxe IoT Internship Project Evaluation & Defense**. It contains the exact technical questions evaluators and project viva panels ask, along with structured, academically rigorous answers.

---

### ❓ Question 1: Why did you implement Edge AI on the ESP32 instead of running machine learning in the cloud?
**Model Answer:**
> *"There are three critical reasons: **Latency**, **Reliability**, and **Bandwidth/Cost**.*
> 1. ***Sub-millisecond Latency:*** *Electrical grid transients and transformer overcurrents occur in milliseconds. Sending high-frequency analog sensor readings to a cloud server and awaiting an inference response takes between 500ms and 2000ms over cellular or WiFi networks, which is too slow to prevent transformer core thermal stress.*
> 2. ***Zero-Downtime Autonomous Operation:*** *If cloud connectivity drops due to ISP or cellular tower outages, a cloud-dependent charger freezes or fails to protect local assets. Our ESP32 runs Scikit-Learn transpiled C++ inference locally, ensuring 100% autonomous operation even without internet.*
> 3. ***Scalability & Operating Cost:*** *Streaming raw ADC telemetry every 10ms for thousands of charging bays would generate massive network traffic and cloud compute bills. By running TinyML locally, the ESP32 only publishes aggregated summaries to ThingsBoard every 5 seconds."*

---

### ❓ Question 2: How was the Machine Learning model trained and transpiled into embedded C++?
**Model Answer:**
> *"We followed a standard TinyML workflow:*
> 1. ***Data Collection & Preprocessing:*** *We used historical EV charging session logs comprising time of day, day of week, bay occupancy, charging current, session elapsed time, and historical arrival rates.*
> 2. ***Model Training:*** *In Python, we trained a Logistic Regression classifier using `scikit-learn` with L2 regularization to calculate vehicle arrival probability, and a Decision Tree Regressor to estimate remaining session duration.*
> 3. ***Transpilation to C++:*** *Rather than running an interpreter or heavy runtime, we transpiled the trained Scikit-Learn weights and decision tree splits directly into pure, branchless embedded C++ code using `m2cgen` (Model to Code Generator) and `micromlgen`.*
> 4. ***Deterministic Memory:*** *The resulting code in `edge_ai.h` and `edge_ai.cpp` uses static arrays with zero dynamic heap allocations (`malloc`/`new`), executing in under **0.85 ms** with only **45 KB** of memory footprint."*

---

### ❓ Question 3: Explain the 6-dimensional input vector for your arrival probability model.
**Model Answer:**
> *"The input vector is defined as:*
> $$\vec{x} = [x_0, x_1, x_2, x_3, x_4, x_5]$$
> *Where:*
> - $x_0$ *(Hour of Day, 0–23): Captures diurnal traffic curves (morning and evening commute peaks).*
> - $x_1$ *(Day of Week, 0–6): Distinguishes high weekday commercial/office rush from weekend leisure trips.*
> - $x_2$ *(Bay Occupancy Count, 0–N): Captures current station utilization.*
> - $x_3$ *(Average Current Draw, A): Measures the electrical stress currently drawn by active bays.*
> - $x_4$ *(Session Elapsed Time, min): Tracks how long connected vehicles have occupied their bays.*
> - $x_5$ *(Historical Arrival Rate): A normalized moving average of vehicle entries per hour.*
>
> *The linear combination $z = \beta_0 + \sum \beta_i x_i$ is passed through the standard Sigmoid activation function $\sigma(z) = \frac{1}{1 + e^{-z}}$ to yield a continuous probability score between $0.00$ and $1.00$."*

---

### ❓ Question 4: How does the 50% PWM load-shedding throttle work on your hardware?
**Model Answer:**
> *"In our firmware (`main.cpp` and `optimization.cpp`), when the current draw exceeds 16A or the aggregate station load reaches the transformer capacity limit, the optimizer enters the `THROTTLE` state.*
> - *We implement a 2000-millisecond time-window phase.*
> - *During a 50% throttle, the relay contactor is energized for 1000ms (`RELAY_ON`) and de-energized for 1000ms (`RELAY_OFF`).*
> - *In commercial IEC 61851-1 EVSE equipment, this is achieved smoothly by modulating the **Control Pilot (CP) 1 kHz PWM signal** (e.g. duty cycle from 53.3% down to 26.6%), signaling the EV's onboard charger to reduce current draw from 32A down to 16A without opening the main contactor.*
> - *In our prototype simulation, the 2-second relay switching visually and physically demonstrates active duty-cycle power throttling."*

---

### ❓ Question 5: Why did you wire the potentiometers to pins D34 and D35 specifically?
**Model Answer:**
> *"The ESP32 features two separate Analog-to-Digital Converters: **ADC1** and **ADC2**.*
> - *GPIOs connected to ADC2 (such as D0, D2, D4, D12-D15, D25-D27) are shared with the internal ESP32 WiFi and Bluetooth baseband hardware. Whenever WiFi is actively transmitting or receiving packets, ADC2 is locked by the radio driver, causing `analogRead()` calls to return `0` or crash.*
> - *Pins **D34 (ADC1_CH6)** and **D35 (ADC1_CH7)** belong to **ADC1**, which is completely independent of the WiFi radio. This guarantees continuous, jitter-free analog measurements of grid voltage and load current during high-speed MQTT streaming."*

---

### ❓ Question 6: Why is the relay module Active-LOW, and why did you use optocoupler isolation?
**Model Answer:**
> *"An Active-LOW relay module requires its input pin (`IN`) to be pulled to `LOW` (GND) to turn on the relay.*
> 1. ***Fail-Safe Boot Behavior:*** *During microcontroller bootup or reset, ESP32 GPIOs default to high-impedance inputs with weak pull-ups (`HIGH`). An active-LOW relay ensures that the contactor remains safely open (`OFF`) while the MCU boots, preventing accidental high-voltage engagement.*
> 2. ***Galvanic Optocoupler Isolation:*** *The relay module uses an onboard PC817 optocoupler. The ESP32 drives an internal infrared LED, which optically switches a phototransistor on the 5V relay coil side. There is zero electrical copper connection between the ESP32 3.3V logic circuit and the 250V AC contactor circuit. This completely isolates the MCU from inductive flyback spikes and switching noise."*

---

### ❓ Question 7: Explain your tactile button wiring and why diagonal connection was required.
**Model Answer:**
> *"Standard 4-pin tactile push buttons contain an internal metal leadframe where pairs of pins on the same side are permanently shorted together internally. If both the GPIO pin and GND wire are connected to the same internally shorted side, the circuit is permanently shorted or open regardless of button clicks.*
> *By connecting **diagonally opposite pins** (Top-Left to GPIO D32, Bottom-Right to GND), the circuit is guaranteed to pass across the flexible mechanical contact dome inside the button. When pressed, the dome snaps downward, bridging the open circuit cleanly. We combined this with internal software pull-up (`INPUT_PULLUP`) and a 50-millisecond non-blocking software debounce timer to filter out mechanical contact bounce."*

---

### ❓ Question 8: How does the Battery Swapping Station (BSS) double as an Energy Storage System (ESS)?
**Model Answer:**
> *"This is a core architectural innovation of our project.*
> - *In a conventional charging plaza, rapid chargers draw enormous instantaneous power from the local distribution transformer during peak hours.*
> - *In our hybrid architecture, the Battery Swapping cabinet holds dozens of battery packs.*
> - *During off-peak midnight hours (11 PM – 6 AM), when grid tariffs are low and renewable energy is abundant, depleted packs are slowly recharged.*
> - *During evening peak hours (6 PM – 10 PM), the swapping cabinet ceases pulling grid power and can actually discharge energy into the station's DC bus (Vehicle-to-Station / V2G), buffering the plug-in EV chargers. This achieves **peak shaving** without upgrading the utility substation transformer."*

---

### ❓ Question 9: What happens if the internet goes down? Does the station keep charging?
**Model Answer:**
> *"Yes, the charging station continues operating with 100% functionality.*
> *Because all sensing, TinyML prediction, overcurrent protection (>16A), thermal cutoff (>45°C), and relay duty-cycle actuation are implemented locally in the ESP32 firmware (`main.cpp` and `optimization.cpp`), the station does not depend on cloud connectivity to maintain safety and load balancing.*
> *ThingsBoard Cloud serves purely as an asynchronous telemetry and remote supervisory layer. If WiFi disconnects, the station logs a warning, continues local closed-loop operation, and automatically reconnects via non-blocking retry loops when the network returns."*

---

### ❓ Question 10: What international standards did you reference for the LED signaling?
**Model Answer:**
> *"We aligned our status indication with **IEC 61851-1 (Electric Vehicle Conductive Charging System)** standard states:*
> - ***Solid Green (D18 ON):*** *Corresponds to State A (Standby / Free) or State B/C (Vehicle Connected & Normal Charging under 16A).*
> - ***Blinking Red (D21 500ms):*** *Corresponds to Non-critical Warning / Active Power Throttling, notifying the driver that the station is actively shedding load.*
> - ***Solid Red (D21 ON):*** *Corresponds to State E/F (Fault Isolation / Thermal Emergency Cutoff), indicating that power is completely isolated due to a detected temperature above 45°C."*
