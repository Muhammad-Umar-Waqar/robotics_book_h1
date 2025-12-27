---
title: rclpy Basics
description: Understanding the Python client library for ROS 2 and its application to humanoid robotics
sidebar_position: 6
tags: [python, rclpy, nodes, publishers, subscribers, services]
difficulty: beginner
estimatedReadingTime: 12
---

# rclpy Basics

This section introduces rclpy, the Python client library for ROS 2, and demonstrates how to use it effectively for humanoid robotics applications.

## What is rclpy?

rclpy is the Python client library for ROS 2 that provides Python bindings for the ROS 2 middleware (rcl). It allows Python developers to create ROS 2 nodes, publish and subscribe to topics, provide and use services, and execute actions.

## Basic Node Structure

### Creating a Simple Node

```python
import rclpy
from rclpy.node import Node

class HumanoidControllerNode(Node):
    def __init__(self):
        super().__init__('humanoid_controller')
        self.get_logger().info('Humanoid Controller Node initialized')

def main(args=None):
    rclpy.init(args=args)
    node = HumanoidControllerNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Key Components

1. **Node**: The basic execution unit in ROS 2
2. **Logger**: For outputting information, warnings, and errors
3. **Initialization**: Setting up the ROS 2 communication system
4. **Spin**: Keeping the node active and processing callbacks

## Publishers and Subscribers

### Creating Publishers

```python
from std_msgs.msg import Float64MultiArray
import rclpy
from rclpy.node import Node

class JointCommandPublisher(Node):
    def __init__(self):
        super().__init__('joint_command_publisher')
        self.publisher = self.create_publisher(
            Float64MultiArray,
            'joint_commands',
            10  # queue size
        )
        # Create a timer to publish messages periodically
        self.timer = self.create_timer(0.1, self.timer_callback)  # 10Hz
        self.i = 0

    def timer_callback(self):
        msg = Float64MultiArray()
        msg.data = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5]  # Example joint positions
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: {msg.data}')
```

### Creating Subscribers

```python
from sensor_msgs.msg import JointState
import rclpy
from rclpy.node import Node

class JointStateSubscriber(Node):
    def __init__(self):
        super().__init__('joint_state_subscriber')
        self.subscription = self.create_subscription(
            JointState,
            'joint_states',
            self.listener_callback,
            10  # queue size
        )
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'Received joint states: {msg.position}')
```

## Services in rclpy

### Creating a Service Server

```python
from example_interfaces.srv import SetBool
import rclpy
from rclpy.node import Node

class RobotService(Node):
    def __init__(self):
        super().__init__('robot_service')
        self.srv = self.create_service(
            SetBool,
            'enable_robot',
            self.enable_robot_callback
        )

    def enable_robot_callback(self, request, response):
        if request.data:
            self.get_logger().info('Enabling robot')
            # Enable robot logic here
            response.success = True
            response.message = 'Robot enabled'
        else:
            self.get_logger().info('Disabling robot')
            # Disable robot logic here
            response.success = True
            response.message = 'Robot disabled'
        return response
```

### Using a Service Client

```python
from example_interfaces.srv import SetBool
import rclpy
from rclpy.node import Node

class RobotServiceClient(Node):
    def __init__(self):
        super().__init__('robot_service_client')
        self.cli = self.create_client(SetBool, 'enable_robot')

        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')

        self.req = SetBool.Request()

    def send_request(self, enable):
        self.req.data = enable
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()
```

## Actions in rclpy

### Creating an Action Server

```python
from rclpy.action import ActionServer
from rclpy.node import Node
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
        self.get_logger().info('Executing walk action...')

        feedback_msg = Fibonacci.Feedback()
        feedback_msg.sequence = [0, 1]

        for i in range(1, goal_handle.request.order):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Walk action canceled')
                return Fibonacci.Result()

            feedback_msg.sequence.append(
                feedback_msg.sequence[i] + feedback_msg.sequence[i-1])

            goal_handle.publish_feedback(feedback_msg)

        goal_handle.succeed()
        result = Fibonacci.Result()
        result.sequence = feedback_msg.sequence
        self.get_logger().info('Walk action completed')
        return result
```

### Creating an Action Client

```python
from rclpy.action import ActionClient
from rclpy.node import Node
from example_interfaces.action import Fibonacci

class WalkActionClient(Node):
    def __init__(self):
        super().__init__('walk_action_client')
        self._action_client = ActionClient(
            self,
            Fibonacci,
            'walk_to_location')

    def send_goal(self, order):
        goal_msg = Fibonacci.Goal()
        goal_msg.order = order

        self._action_client.wait_for_server()
        self._send_goal_future = self._action_client.send_goal_async(
            goal_msg,
            feedback_callback=self.feedback_callback)

        self._send_goal_future.add_done_callback(self.goal_response_callback)

    def goal_response_callback(self, future):
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().info('Goal rejected')
            return

        self.get_logger().info('Goal accepted')
        self._get_result_future = goal_handle.get_result_async()
        self._get_result_future.add_done_callback(self.get_result_callback)

    def feedback_callback(self, feedback_msg):
        self.get_logger().info(f'Received feedback: {feedback_msg.feedback.sequence}')

    def get_result_callback(self, future):
        result = future.result().result
        self.get_logger().info(f'Result: {result.sequence}')
```

## Parameters in rclpy

### Declaring and Using Parameters

```python
import rclpy
from rclpy.node import Node

class ParameterNode(Node):
    def __init__(self):
        super().__init__('parameter_node')

        # Declare parameters with default values
        self.declare_parameter('robot_name', 'humanoid_robot')
        self.declare_parameter('control_frequency', 100)
        self.declare_parameter('safety_limits', [1.0, 1.0, 1.0])

        # Access parameter values
        self.robot_name = self.get_parameter('robot_name').value
        self.frequency = self.get_parameter('control_frequency').value
        self.limits = self.get_parameter('safety_limits').value

        self.get_logger().info(f'Robot name: {self.robot_name}')
        self.get_logger().info(f'Control frequency: {self.frequency} Hz')
```

## Timers and Callbacks

### Creating Timers

```python
import rclpy
from rclpy.node import Node
from rclpy.timer import Timer

class TimerNode(Node):
    def __init__(self):
        super().__init__('timer_node')

        # Create a timer that calls a callback every 0.5 seconds
        self.timer = self.create_timer(0.5, self.timer_callback)
        self.counter = 0

    def timer_callback(self):
        self.get_logger().info(f'Timer callback called {self.counter} times')
        self.counter += 1
```

## Multi-threading Considerations

### Using MultiThreadedExecutor

```python
import rclpy
from rclpy.executors import MultiThreadedExecutor
from rclpy.node import Node

class MultiThreadedNode(Node):
    def __init__(self):
        super().__init__('multi_threaded_node')
        # Node implementation here

def main(args=None):
    rclpy.init(args=args)
    node = MultiThreadedNode()

    # Use multi-threaded executor
    executor = MultiThreadedExecutor()
    executor.add_node(node)

    try:
        executor.spin()
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()
```

## Error Handling and Logging

### Proper Error Handling

```python
import rclpy
from rclpy.node import Node
from rclpy.exceptions import ParameterNotDeclaredException

class RobustNode(Node):
    def __init__(self):
        super().__init__('robust_node')

        try:
            self.declare_parameter('critical_param')
            self.critical_value = self.get_parameter('critical_param').value
        except ParameterNotDeclaredException:
            self.get_logger().error('Critical parameter not provided')
            raise

        # Handle potential exceptions in callbacks
        self.subscription = self.create_subscription(
            SomeMessage,
            'topic',
            self.safe_callback,
            10
        )

    def safe_callback(self, msg):
        try:
            # Process message safely
            result = self.process_message(msg)
        except Exception as e:
            self.get_logger().error(f'Error processing message: {e}')
```

## Best Practices for Humanoid Robotics

### Resource Management

- Always call `destroy_node()` to clean up resources
- Use appropriate queue sizes for publishers and subscribers
- Implement proper error handling for safety-critical operations

### Performance Considerations

- Use timers instead of busy-waiting loops
- Consider message size and frequency for real-time systems
- Use appropriate QoS settings for different types of data

### Safety Considerations

- Implement timeouts for service and action calls
- Use parameter validation for critical configuration values
- Log important state changes for debugging

## Summary

rclpy provides the essential tools for creating Python-based ROS 2 nodes that can interact with humanoid robots. Understanding these basics is crucial for implementing AI agents that can effectively control robotic systems.

## Navigation

- **Previous**: [Chapter 2 Introduction](./index.md)
- **Next**: [AI to Robot Bridge](./ai-robot-bridge.md)
- **Up**: [Chapter 2](./index.md)