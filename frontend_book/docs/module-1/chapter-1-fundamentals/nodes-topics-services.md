---
title: Nodes, Topics, Services, and Actions
description: Understanding the core communication patterns in ROS 2 for humanoid robotics
sidebar_position: 2
tags: [architecture, communication, nodes, topics, services, actions]
difficulty: beginner
estimatedReadingTime: 10
---

# Nodes, Topics, Services, and Actions

In this section, we'll explore the fundamental communication patterns in ROS 2 that enable the middleware nervous system for humanoid robots. Understanding these concepts is crucial for developing effective robot control systems.

## Nodes

A **Node** is the fundamental building block of a ROS 2 system. It represents a single executable process that performs a specific task. In the context of humanoid robotics, nodes can represent:

- Sensor processing units (e.g., camera image processing, IMU data handling)
- Control algorithms (e.g., walking pattern generators, balance controllers)
- Perception systems (e.g., object detection, human tracking)
- Actuator interfaces (e.g., motor controllers, joint position managers)

### Creating Nodes

Nodes are typically implemented as classes that inherit from `rclpy.Node` in Python:

```python
import rclpy
from rclpy.node import Node

class HumanoidControllerNode(Node):
    def __init__(self):
        super().__init__('humanoid_controller')
        # Node initialization code here
```

## Topics

**Topics** enable asynchronous, many-to-many communication through a publish-subscribe model. This is ideal for continuous data streams like sensor readings or actuator commands.

### Use Cases in Humanoid Robotics

- Publishing joint states from sensors
- Broadcasting camera images from multiple cameras
- Sharing localization information
- Transmitting control commands to actuators

### Example Code

```python
from std_msgs.msg import Float64MultiArray

class JointStatePublisher(Node):
    def __init__(self):
        super().__init__('joint_state_publisher')
        self.publisher = self.create_publisher(Float64MultiArray, 'joint_states', 10)

    def publish_joint_states(self, positions):
        msg = Float64MultiArray()
        msg.data = positions
        self.publisher.publish(msg)
```

## Services

**Services** provide synchronous, request-response communication for one-to-one interactions. This is useful for operations that require a guaranteed response.

### Use Cases in Humanoid Robotics

- Requesting robot calibration
- Querying robot status
- Initiating specific behaviors
- Saving robot configurations

### Example Code

```python
from example_interfaces.srv import SetBool

class BehaviorService(Node):
    def __init__(self):
        super().__init__('behavior_service')
        self.srv = self.create_service(SetBool, 'start_behavior', self.behavior_callback)

    def behavior_callback(self, request, response):
        if request.data:
            # Start behavior
            response.success = True
            response.message = 'Behavior started'
        else:
            # Stop behavior
            response.success = True
            response.message = 'Behavior stopped'
        return response
```

## Actions

**Actions** provide goal-oriented communication for long-running tasks with feedback. This is particularly useful for complex humanoid robot behaviors that take time to complete.

### Use Cases in Humanoid Robotics

- Walking to a specific location
- Executing complex manipulation tasks
- Performing calibration procedures
- Running full-body motion sequences

### Example Code

```python
from rclpy.action import ActionServer
from example_interfaces.action import Fibonacci

class WalkActionServer(Node):
    def __init__(self):
        super().__init__('walk_action_server')
        self._action_server = ActionServer(
            self,
            Fibonacci,
            'walk_to_location',
            self.execute_callback)

    def execute_callback(self, goal_handle):
        # Execute walking behavior
        feedback_msg = Fibonacci.Feedback()
        result = Fibonacci.Result()

        # Implementation details...
        goal_handle.succeed()
        return result
```

## Communication Architecture in Humanoid Robots

In humanoid robotics, the communication architecture typically follows this pattern:

```
Sensors → Perception → Decision Making → Control → Actuators
   ↓           ↓              ↓           ↓        ↓
Nodes → Topics/Services → Nodes → Topics → Nodes
```

This architecture allows for:
- Modular development of robot capabilities
- Independent testing of individual components
- Easy replacement of components
- Scalable system design

## Best Practices for Humanoid Robotics

1. **Modularity**: Keep nodes focused on single responsibilities
2. **Real-time considerations**: Use appropriate QoS settings for time-sensitive data
3. **Safety**: Implement proper error handling and fail-safes
4. **Resource management**: Consider computational constraints of humanoid platforms

## Summary

Understanding nodes, topics, services, and actions is fundamental to developing effective ROS 2 systems for humanoid robotics. These communication patterns form the backbone of the robotic nervous system, enabling complex behaviors through well-defined interfaces.

## Navigation

- **Previous**: [Chapter 1 Introduction](./index.md)
- **Next**: [DDS-based Communication and Real-time Constraints](./dds-communication.md)
- **Up**: [Chapter 1](./index.md)