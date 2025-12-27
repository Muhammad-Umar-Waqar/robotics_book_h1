---
title: Perception to Actuation Flow
description: Understanding the complete message flow from perception → decision → actuation in humanoid robotics
sidebar_position: 8
tags: [perception, decision, actuation, pipeline, flow]
difficulty: advanced
estimatedReadingTime: 18
---

# Perception to Actuation Flow

This section explores the complete message flow from perception → decision → actuation in humanoid robotics, demonstrating how to implement the full pipeline that connects sensors to AI decision-making to robot actuators.

## Understanding the Flow

### The Complete Pipeline

The perception-to-actuation flow in humanoid robotics involves three key stages:

```
Perception → Decision → Actuation
   ↓           ↓         ↓
Sensors → AI Logic → Actuators
```

Each stage has specific requirements and challenges in the humanoid robotics context:

- **Perception**: Processing sensor data to understand the environment
- **Decision**: Using AI to determine appropriate actions
- **Actuation**: Converting decisions to physical robot movements

## Perception Stage

### Sensor Data Processing

The perception stage processes data from various sensors to create a coherent understanding of the robot's environment and state:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState, Image, Imu, LaserScan
from geometry_msgs.msg import PointStamped
from std_msgs.msg import Float64MultiArray
from cv_bridge import CvBridge
import numpy as np

class PerceptionNode(Node):
    def __init__(self):
        super().__init__('perception_node')

        # Initialize sensor subscribers
        self.joint_sub = self.create_subscription(
            JointState,
            'joint_states',
            self.joint_callback,
            10
        )

        self.camera_sub = self.create_subscription(
            Image,
            'camera/image_raw',
            self.camera_callback,
            10
        )

        self.imu_sub = self.create_subscription(
            Imu,
            'imu/data',
            self.imu_callback,
            10
        )

        self.laser_sub = self.create_subscription(
            LaserScan,
            'scan',
            self.laser_callback,
            10
        )

        # Publisher for processed perception data
        self.perception_pub = self.create_publisher(
            Float64MultiArray,
            'processed_perception',
            10
        )

        # Initialize sensor data storage
        self.joint_data = JointState()
        self.cv_bridge = CvBridge()
        self.latest_image = None
        self.imu_data = None
        self.laser_data = None

        # Timer for perception processing
        self.perception_timer = self.create_timer(0.05, self.process_perception)  # 20Hz

    def joint_callback(self, msg):
        """Process joint state data"""
        self.joint_data = msg
        self.get_logger().debug(f'Joint positions: {msg.position}')

    def camera_callback(self, msg):
        """Process camera image data"""
        try:
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, "bgr8")
            self.latest_image = cv_image
        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

    def imu_callback(self, msg):
        """Process IMU data"""
        self.imu_data = msg

    def laser_callback(self, msg):
        """Process laser scan data"""
        self.laser_data = msg

    def process_perception(self):
        """Process all sensor data and create perception output"""
        try:
            # Extract relevant features from sensor data
            perception_features = self.extract_features()

            # Create perception message
            perception_msg = Float64MultiArray()
            perception_msg.data = perception_features

            # Publish processed perception data
            self.perception_pub.publish(perception_msg)

            self.get_logger().info(f'Published perception data: {len(perception_features)} features')

        except Exception as e:
            self.get_logger().error(f'Error in perception processing: {e}')

    def extract_features(self):
        """Extract relevant features from sensor data"""
        features = []

        # Joint position features
        if self.joint_data.position:
            features.extend(self.joint_data.position[:6])  # First 6 joints

        # IMU features
        if self.imu_data:
            features.append(self.imu_data.linear_acceleration.z)  # Gravity reference
            features.append(self.imu_data.angular_velocity.z)    # Angular velocity

        # Laser features (simplified)
        if self.laser_data and self.laser_data.ranges:
            # Extract distance to closest obstacle
            min_distance = min(self.laser_data.ranges) if self.laser_data.ranges else 10.0
            features.append(min_distance)

        return features
```

### Multi-Sensor Fusion

For humanoid robots, combining data from multiple sensors is crucial:

```python
class SensorFusionNode(Node):
    def __init__(self):
        super().__init__('sensor_fusion_node')

        # All sensor subscribers
        self.joint_sub = self.create_subscription(JointState, 'joint_states', self.joint_callback, 10)
        self.imu_sub = self.create_subscription(Imu, 'imu/data', self.imu_callback, 10)
        self.odom_sub = self.create_subscription(Odometry, 'odom', self.odom_callback, 10)

        # Publisher for fused data
        self.fused_pub = self.create_publisher(Float64MultiArray, 'fused_perception', 10)

        # Store sensor data with timestamps
        self.joint_data = None
        self.imu_data = None
        self.odom_data = None

    def joint_callback(self, msg):
        self.joint_data = (msg, self.get_clock().now())

    def imu_callback(self, msg):
        self.imu_data = (msg, self.get_clock().now())

    def odom_callback(self, msg):
        self.odom_data = (msg, self.get_clock().now())

    def fuse_sensors(self):
        """Fuse data from multiple sensors"""
        # Check if we have recent data from all sensors
        if not all([self.joint_data, self.imu_data, self.odom_data]):
            return None

        # Get current time for synchronization
        current_time = self.get_clock().now()

        # Check data freshness (within 100ms)
        if any((current_time - data[1]).nanoseconds > 100000000
               for data in [self.joint_data, self.imu_data, self.odom_data]):
            self.get_logger().warn('Sensor data is stale')
            return None

        # Perform sensor fusion
        fused_data = self.perform_fusion(
            self.joint_data[0],
            self.imu_data[0],
            self.odom_data[0]
        )

        return fused_data

    def perform_fusion(self, joint_state, imu_data, odom_data):
        """Perform actual sensor fusion"""
        fused_features = []

        # Joint positions and velocities
        fused_features.extend(joint_state.position[:6])
        fused_features.extend(joint_state.velocity[:6])

        # IMU data
        fused_features.append(imu_data.linear_acceleration.z)
        fused_features.append(imu_data.angular_velocity.z)

        # Odometry data
        fused_features.append(odom_data.pose.pose.position.x)
        fused_features.append(odom_data.pose.pose.position.y)

        return fused_features
```

## Decision Stage

### AI Decision Making

The decision stage processes perception data through AI models to determine appropriate actions:

```python
import numpy as np
from sklearn.preprocessing import StandardScaler

class DecisionNode(Node):
    def __init__(self):
        super().__init__('decision_node')

        # Subscriber for perception data
        self.perception_sub = self.create_subscription(
            Float64MultiArray,
            'processed_perception',
            self.perception_callback,
            10
        )

        # Publisher for decisions
        self.decision_pub = self.create_publisher(
            Float64MultiArray,
            'ai_decisions',
            10
        )

        # Initialize AI model
        self.ai_model = self.load_ai_model()
        self.scaler = StandardScaler()

        # Store perception history for temporal reasoning
        self.perception_history = []
        self.max_history = 10

    def perception_callback(self, msg):
        """Process incoming perception data"""
        try:
            # Convert perception data to numpy array
            perception_array = np.array(msg.data)

            # Normalize perception data
            normalized_perception = self.normalize_perception(perception_array)

            # Add to history
            self.perception_history.append(normalized_perception)
            if len(self.perception_history) > self.max_history:
                self.perception_history.pop(0)

            # Make decision
            decision = self.make_decision(normalized_perception)

            # Publish decision
            decision_msg = Float64MultiArray()
            decision_msg.data = decision.tolist()
            self.decision_pub.publish(decision_msg)

            self.get_logger().info(f'AI decision made: {decision[:3]}...')  # Show first 3 elements

        except Exception as e:
            self.get_logger().error(f'Error in decision making: {e}')

    def normalize_perception(self, perception):
        """Normalize perception data"""
        # Reshape for scaler if needed
        if len(perception.shape) == 1:
            perception = perception.reshape(1, -1)

        # Fit scaler on first call, transform on subsequent calls
        try:
            normalized = self.scaler.transform(perception)
        except ValueError:
            # Scaler not fitted yet
            normalized = self.scaler.fit_transform(perception)

        return normalized.flatten()

    def make_decision(self, perception):
        """Make decision based on perception data"""
        try:
            # Use AI model to make decision
            decision = self.ai_model.predict([perception])
            return decision[0]  # Return first prediction
        except Exception as e:
            self.get_logger().error(f'Error in AI prediction: {e}')
            # Return safe default decision
            return np.zeros(len(perception))  # Default to zero movement

    def load_ai_model(self):
        """Load AI model (simplified example)"""
        # In a real implementation, this would load a trained model
        # For example: a neural network, decision tree, or other ML model
        return MockAIModel()

class MockAIModel:
    """Mock AI model for demonstration"""
    def predict(self, X):
        """Mock prediction function"""
        # Return a decision based on input (simplified)
        # In reality, this would be a complex ML model
        result = []
        for x in X:
            # Simple example: if any sensor value > 0.5, move away from it
            decision = np.zeros(len(x))
            for i, val in enumerate(x):
                if abs(val) > 0.5:
                    decision[i] = -0.1 * np.sign(val)  # Move away from high values
            result.append(decision)
        return np.array(result)
```

### Temporal Decision Making

For humanoid robots, decisions often need to consider temporal context:

```python
class TemporalDecisionNode(Node):
    def __init__(self):
        super().__init__('temporal_decision_node')

        self.perception_sub = self.create_subscription(
            Float64MultiArray, 'processed_perception', self.perception_callback, 10
        )

        self.decision_pub = self.create_publisher(Float64MultiArray, 'temporal_decisions', 10)

        # Store temporal context
        self.perception_sequence = []
        self.max_sequence_length = 20
        self.sequence_step = 5  # Use every 5th frame

    def perception_callback(self, msg):
        """Process perception with temporal context"""
        try:
            # Add to sequence
            self.perception_sequence.append(np.array(msg.data))

            # Keep only recent history
            if len(self.perception_sequence) > self.max_sequence_length:
                self.perception_sequence.pop(0)

            # Make temporal decision if we have enough data
            if len(self.perception_sequence) >= self.sequence_step:
                decision = self.make_temporal_decision()

                decision_msg = Float64MultiArray()
                decision_msg.data = decision
                self.decision_pub.publish(decision_msg)

        except Exception as e:
            self.get_logger().error(f'Error in temporal decision: {e}')

    def make_temporal_decision(self):
        """Make decision considering temporal sequence"""
        # Example: detect trends in sensor data
        sequence = np.array(self.perception_sequence[-self.sequence_step:])

        # Calculate trends (derivatives)
        if len(sequence) > 1:
            trends = np.diff(sequence, axis=0)
            avg_trend = np.mean(trends, axis=0)
        else:
            avg_trend = np.zeros(len(sequence[0]))

        # Make decision based on current state and trends
        current_state = sequence[-1]
        decision = current_state * 0.1 + avg_trend * 0.5  # Weighted combination

        return decision.tolist()
```

## Actuation Stage

### Converting Decisions to Actions

The actuation stage converts AI decisions into actual robot movements:

```python
from control_msgs.msg import JointTrajectoryControllerState
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint

class ActuationNode(Node):
    def __init__(self):
        super().__init__('actuation_node')

        # Subscriber for AI decisions
        self.decision_sub = self.create_subscription(
            Float64MultiArray,
            'ai_decisions',
            self.decision_callback,
            10
        )

        # Publisher for joint commands
        self.joint_cmd_pub = self.create_publisher(
            JointTrajectory,
            'joint_trajectory_controller/joint_trajectory',
            10
        )

        # Publisher for gripper commands
        self.gripper_cmd_pub = self.create_publisher(
            Float64MultiArray,
            'gripper_commands',
            10
        )

        # Get robot joint names
        self.joint_names = self.get_joint_names()
        self.current_joint_positions = {}

    def decision_callback(self, msg):
        """Convert AI decision to robot actuation"""
        try:
            # Convert decision to appropriate action format
            joint_positions = self.convert_decision_to_joints(msg.data)

            # Validate joint positions
            validated_positions = self.validate_joint_positions(joint_positions)

            # Publish joint trajectory command
            trajectory_msg = self.create_joint_trajectory(validated_positions)
            self.joint_cmd_pub.publish(trajectory_msg)

            self.get_logger().info(f'Actuation command sent: {validated_positions[:3]}...')

        except Exception as e:
            self.get_logger().error(f'Error in actuation: {e}')

    def convert_decision_to_joints(self, decision_data):
        """Convert AI decision to joint positions"""
        # This conversion depends on your specific robot
        # Example: map decision values to joint positions
        joint_positions = []

        # Map decision data to joint positions (simplified)
        for i in range(min(len(decision_data), len(self.joint_names))):
            # Scale decision value to joint limits
            raw_value = decision_data[i]
            # Map from [-1, 1] to joint limits [min_pos, max_pos]
            scaled_value = self.scale_to_joint_limits(raw_value, i)
            joint_positions.append(scaled_value)

        # Fill remaining joints with current positions
        while len(joint_positions) < len(self.joint_names):
            joint_positions.append(0.0)  # Default to zero position

        return joint_positions

    def scale_to_joint_limits(self, value, joint_index):
        """Scale value to joint limits"""
        # In a real implementation, you would have joint limits
        # For now, assume limits of [-π, π]
        joint_limits = (-3.14, 3.14)
        scaled = np.clip(value, -1, 1)  # First clip to [-1, 1]
        # Then scale to actual joint limits
        scaled = joint_limits[0] + (scaled + 1) * (joint_limits[1] - joint_limits[0]) / 2
        return scaled

    def validate_joint_positions(self, positions):
        """Validate joint positions are within safe limits"""
        validated = []
        for pos in positions:
            # Apply safety limits
            safe_pos = max(min(pos, 3.0), -3.0)  # Example limits
            validated.append(safe_pos)
        return validated

    def create_joint_trajectory(self, positions):
        """Create joint trajectory message"""
        trajectory = JointTrajectory()
        trajectory.joint_names = self.joint_names

        # Create trajectory point
        point = JointTrajectoryPoint()
        point.positions = positions
        point.velocities = [0.0] * len(positions)  # Start with zero velocity
        point.accelerations = [0.0] * len(positions)  # Start with zero acceleration

        # Set timing (move to position in 0.5 seconds)
        point.time_from_start.sec = 0
        point.time_from_start.nanosec = 500000000  # 0.5 seconds

        trajectory.points = [point]
        return trajectory

    def get_joint_names(self):
        """Get joint names for the robot"""
        # In a real implementation, this would come from robot description
        # For now, return a mock list
        return [
            'left_hip_joint', 'left_knee_joint', 'left_ankle_joint',
            'right_hip_joint', 'right_knee_joint', 'right_ankle_joint',
            'left_shoulder_joint', 'left_elbow_joint', 'right_shoulder_joint', 'right_elbow_joint'
        ]
```

## Complete Integration

### Full Perception-Decision-Actuation System

```python
class CompletePDAChain(Node):
    def __init__(self):
        super().__init__('complete_pda_chain')

        # Perception components
        self.joint_sub = self.create_subscription(JointState, 'joint_states', self.joint_callback, 10)
        self.imu_sub = self.create_subscription(Imu, 'imu/data', self.imu_callback, 10)
        self.perception_pub = self.create_publisher(Float64MultiArray, 'processed_perception', 10)

        # Decision components
        self.perception_sub = self.create_subscription(Float64MultiArray, 'processed_perception', self.perception_callback, 10)
        self.decision_pub = self.create_publisher(Float64MultiArray, 'ai_decisions', 10)

        # Actuation components
        self.decision_sub = self.create_subscription(Float64MultiArray, 'ai_decisions', self.decision_callback, 10)
        self.joint_cmd_pub = self.create_publisher(JointTrajectory, 'joint_trajectory_controller/joint_trajectory', 10)

        # Data storage
        self.joint_data = JointState()
        self.imu_data = None
        self.perception_features = []
        self.ai_decisions = []

        # Timers for each stage
        self.perception_timer = self.create_timer(0.05, self.process_perception)  # 20Hz
        self.decision_timer = self.create_timer(0.1, self.process_decision)       # 10Hz
        self.actuation_timer = self.create_timer(0.01, self.process_actuation)   # 100Hz

    def joint_callback(self, msg):
        """Store joint data"""
        self.joint_data = msg

    def imu_callback(self, msg):
        """Store IMU data"""
        self.imu_data = msg

    def perception_callback(self, msg):
        """Store perception data"""
        self.perception_features = msg.data

    def decision_callback(self, msg):
        """Store decision data"""
        self.ai_decisions = msg.data

    def process_perception(self):
        """Process sensor data"""
        if self.joint_data.position and self.imu_data:
            features = self.extract_features()
            perception_msg = Float64MultiArray()
            perception_msg.data = features
            self.perception_pub.publish(perception_msg)

    def process_decision(self):
        """Process AI decision"""
        if self.perception_features:
            decision = self.make_decision(self.perception_features)
            decision_msg = Float64MultiArray()
            decision_msg.data = decision
            self.decision_pub.publish(decision_msg)

    def process_actuation(self):
        """Process actuation"""
        if self.ai_decisions:
            trajectory = self.create_trajectory(self.ai_decisions)
            self.joint_cmd_pub.publish(trajectory)

    def extract_features(self):
        """Extract features from sensor data"""
        features = []
        if self.joint_data.position:
            features.extend(self.joint_data.position[:6])
        if self.imu_data:
            features.append(self.imu_data.linear_acceleration.z)
        return features

    def make_decision(self, features):
        """Make AI decision"""
        # Simplified decision making
        decision = [x * 0.1 for x in features]  # Example: scale down features
        return decision

    def create_trajectory(self, decisions):
        """Create joint trajectory from decisions"""
        trajectory = JointTrajectory()
        trajectory.joint_names = self.get_joint_names()

        point = JointTrajectoryPoint()
        point.positions = decisions[:len(trajectory.joint_names)]
        point.time_from_start.sec = 0
        point.time_from_start.nanosec = 10000000  # 10ms

        trajectory.points = [point]
        return trajectory

    def get_joint_names(self):
        """Get robot joint names"""
        return ['joint1', 'joint2', 'joint3', 'joint4', 'joint5', 'joint6']
```

## Timing and Synchronization

### Managing Timing Constraints

Humanoid robots have strict timing requirements for different parts of the PDA chain:

```python
class SynchronizedPDA(Node):
    def __init__(self):
        super().__init__('synchronized_pda')

        # All subscribers
        self.joint_sub = self.create_subscription(JointState, 'joint_states', self.joint_callback, 10)
        self.imu_sub = self.create_subscription(Imu, 'imu/data', self.imu_callback, 10)

        # Publishers
        self.decision_pub = self.create_publisher(Float64MultiArray, 'ai_decisions', 10)
        self.trajectory_pub = self.create_publisher(JointTrajectory, 'joint_trajectory', 10)

        # Synchronization variables
        self.joint_data = None
        self.imu_data = None
        self.last_perception_time = None
        self.last_decision_time = None

        # Timers with appropriate frequencies
        self.perception_timer = self.create_timer(0.02, self.synchronized_process)  # 50Hz
        self.control_freq = 100  # 100Hz control loop

    def joint_callback(self, msg):
        self.joint_data = msg

    def imu_callback(self, msg):
        self.imu_data = msg

    def synchronized_process(self):
        """Process with synchronization"""
        # Check if we have all required data
        if self.joint_data and self.imu_data:
            # Process perception
            perception = self.process_perception_sync()

            # Process decision
            decision = self.process_decision_sync(perception)

            # Process actuation
            self.process_actuation_sync(decision)

    def process_perception_sync(self):
        """Synchronized perception processing"""
        # Combine sensor data
        features = []
        if self.joint_data.position:
            features.extend(self.joint_data.position[:6])
        if self.imu_data:
            features.append(self.imu_data.linear_acceleration.z)

        self.last_perception_time = self.get_clock().now()
        return features

    def process_decision_sync(self, perception):
        """Synchronized decision processing"""
        # Make AI decision
        decision = [x * 0.1 for x in perception]  # Example

        self.last_decision_time = self.get_clock().now()
        return decision

    def process_actuation_sync(self, decision):
        """Synchronized actuation"""
        # Create and publish trajectory
        trajectory = self.create_trajectory(decision)
        self.trajectory_pub.publish(trajectory)
```

## Safety Considerations

### Safety in the PDA Chain

```python
class SafePDAChain(Node):
    def __init__(self):
        super().__init__('safe_pda_chain')

        # All the usual subscribers and publishers
        self.joint_sub = self.create_subscription(JointState, 'joint_states', self.joint_callback, 10)
        self.decision_sub = self.create_subscription(Float64MultiArray, 'ai_decisions', self.decision_callback, 10)
        self.trajectory_pub = self.create_publisher(JointTrajectory, 'joint_trajectory', 10)

        # Safety publisher
        self.safety_pub = self.create_publisher(Bool, 'safety_status', 10)

        # Safety monitoring
        self.safety_validator = SafetyValidator(self)
        self.emergency_stop = False

    def decision_callback(self, msg):
        """Process decision with safety checks"""
        if self.emergency_stop:
            self.publish_safe_trajectory()
            return

        # Validate decision
        is_safe, reason = self.safety_validator.validate_decision(msg.data)

        if is_safe:
            # Process safe decision
            trajectory = self.create_trajectory(msg.data)
            self.trajectory_pub.publish(trajectory)
        else:
            self.get_logger().error(f'Safety violation: {reason}')
            self.trigger_emergency_stop()
            self.publish_safe_trajectory()

    def trigger_emergency_stop(self):
        """Trigger emergency stop"""
        self.emergency_stop = True
        self.get_logger().error('EMERGENCY STOP ACTIVATED')

    def publish_safe_trajectory(self):
        """Publish safe trajectory to stop robot"""
        trajectory = JointTrajectory()
        trajectory.joint_names = self.get_joint_names()

        point = JointTrajectoryPoint()
        point.positions = [0.0] * len(trajectory.joint_names)  # Zero positions
        point.velocities = [0.0] * len(trajectory.joint_names)  # Zero velocities
        point.time_from_start.sec = 0
        point.time_from_start.nanosec = 10000000  # 10ms

        trajectory.points = [point]
        self.trajectory_pub.publish(trajectory)

class SafetyValidator:
    def __init__(self, node):
        self.node = node
        self.safety_limits = {
            'max_joint_position': 2.5,
            'max_joint_velocity': 5.0,
            'max_decision_value': 1.0
        }

    def validate_decision(self, decision):
        """Validate decision against safety limits"""
        for value in decision:
            if abs(value) > self.safety_limits['max_decision_value']:
                return False, f'Decision value {value} exceeds limit'

        return True, "Decision is safe"
```

## Performance Optimization

### Optimizing the PDA Chain

```python
import threading
from collections import deque

class OptimizedPDAChain(Node):
    def __init__(self):
        super().__init__('optimized_pda_chain')

        # Optimized data structures
        self.perception_buffer = deque(maxlen=5)
        self.decision_buffer = deque(maxlen=5)

        # Publishers and subscribers
        self.perception_sub = self.create_subscription(Float64MultiArray, 'perception', self.perception_callback, 10)
        self.decision_pub = self.create_publisher(Float64MultiArray, 'decisions', 10)

        # Optimized processing
        self.processing_thread = threading.Thread(target=self.optimized_processing_loop)
        self.processing_thread.daemon = True
        self.processing_thread.start()

    def perception_callback(self, msg):
        """Optimized perception callback"""
        # Add to buffer for batch processing
        self.perception_buffer.append(msg.data)

    def optimized_processing_loop(self):
        """Optimized processing loop"""
        while rclpy.ok():
            # Process perception data
            if self.perception_buffer:
                perception_data = self.perception_buffer[-1]  # Use latest
                decision = self.process_optimized_decision(perception_data)

                decision_msg = Float64MultiArray()
                decision_msg.data = decision
                self.decision_pub.publish(decision_msg)

            # Small sleep to prevent busy waiting
            time.sleep(0.001)  # 1ms

    def process_optimized_decision(self, perception):
        """Optimized decision making"""
        # Use optimized AI model (e.g., quantized model)
        # Simplified for example
        return [x * 0.1 for x in perception]
```

## Summary

The perception-to-actuation flow in humanoid robotics requires careful coordination between:

1. **Perception**: Processing sensor data to understand the environment
2. **Decision**: Using AI to determine appropriate actions
3. **Actuation**: Converting decisions to physical robot movements

Key considerations for humanoid applications:
- **Timing**: Different stages may require different update frequencies
- **Safety**: Multiple safety checks throughout the chain
- **Synchronization**: Ensuring data consistency across stages
- **Performance**: Optimizing for real-time operation
- **Robustness**: Handling failures gracefully

By implementing these patterns, you can create robust perception-decision-actuation pipelines that safely connect AI agents to humanoid robot controllers.

## Navigation

- **Previous**: [AI to Robot Bridge](./ai-robot-bridge.md)
- **Next**: [Chapter 3 - Humanoid Robot Modeling with URDF](../chapter-3-urdf-modeling/index.md)
- **Up**: [Chapter 2](./index.md)