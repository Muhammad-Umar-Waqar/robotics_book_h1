---
sidebar_position: 2
title: "LLM-Based Cognitive Planning"
---

# LLM-Based Cognitive Planning

## Overview

Large Language Models (LLMs) serve as the cognitive engine in Vision-Language-Action (VLA) systems, bridging the gap between high-level natural language goals and low-level robotic actions. This chapter explores how LLMs can be leveraged for intelligent task planning and execution in robotic systems.

## Translating Natural Language Goals into Action Sequences

The core challenge in LLM-based robotic planning is transforming ambiguous, high-level goals into executable action sequences. This process involves several key components:

### Goal Decomposition

LLMs excel at breaking down complex goals into manageable subtasks:

```python
import openai
from typing import List, Dict, Any

class LLMPlanner:
    def __init__(self, model="gpt-3.5-turbo"):
        self.model = model
        self.client = openai.OpenAI()  # Updated OpenAI client

    def decompose_goal(self, goal: str, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Decompose a high-level goal into executable subtasks.

        Args:
            goal: Natural language goal (e.g., "Bring me a cup of coffee")
            context: Environmental and robot state context

        Returns:
            List of subtasks with parameters
        """
        system_prompt = """
        You are an expert robotic task planner. Your job is to break down high-level goals
        into specific, executable subtasks for a robot. Each subtask should be:
        1. Specific and actionable
        2. Include all necessary parameters
        3. Consider the environmental context
        4. Account for potential failure modes

        Return the tasks as a JSON array with the following structure:
        [
          {
            "task_id": "unique identifier",
            "action": "action_name",
            "parameters": {"param1": "value1", ...},
            "preconditions": ["condition1", "condition2"],
            "effects": ["effect1", "effect2"],
            "priority": integer
          }
        ]
        """

        user_prompt = f"""
        Goal: {goal}
        Context: {context}

        Decompose this goal into executable subtasks:
        """

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.1,
            response_format={"type": "json_object"}
        )

        import json
        return json.loads(response.choices[0].message.content)["tasks"]
```

### Context-Aware Planning

Effective planning requires understanding the current environment and robot capabilities:

```python
class ContextAwarePlanner(LLMPlanner):
    def __init__(self, model="gpt-3.5-turbo"):
        super().__init__(model)
        self.robot_capabilities = {
            "navigation": ["move_to", "avoid_obstacles"],
            "manipulation": ["grasp", "release", "transport"],
            "perception": ["detect_objects", "recognize_speakers"],
            "communication": ["speak", "listen"]
        }

    def get_environment_context(self) -> Dict[str, Any]:
        """Retrieve current environmental context."""
        # This would typically interface with ROS 2 topics/services
        return {
            "robot_position": {"x": 0.0, "y": 0.0, "theta": 0.0},
            "available_objects": ["cup", "coffee", "table", "kitchen_counter"],
            "known_locations": {
                "kitchen": {"x": 5.0, "y": 3.0},
                "living_room": {"x": 2.0, "y": 1.0},
                "bedroom": {"x": 8.0, "y": 6.0}
            },
            "robot_state": {
                "battery_level": 0.85,
                "gripper_status": "open",
                "carrying_object": False
            }
        }

    def validate_plan(self, plan: List[Dict], context: Dict) -> Dict[str, Any]:
        """Validate the generated plan against current context."""
        validation_prompt = f"""
        Validate this robot action plan against the current context:

        Plan: {plan}
        Context: {context}

        Check for:
        1. Feasibility of each action given robot capabilities
        2. Logical sequence of actions
        3. Potential conflicts or contradictions
        4. Missing preconditions

        Return validation results as JSON with:
        - "valid": boolean
        - "issues": list of identified issues
        - "suggestions": list of suggested fixes
        """

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": validation_prompt}],
            temperature=0.1,
            response_format={"type": "json_object"}
        )

        import json
        return json.loads(response.choices[0].message.content)
```

## Mapping Plans to ROS 2 Behaviors

The LLM-generated plans must be mapped to actual ROS 2 behaviors and actions:

```python
import rclpy
from rclpy.action import ActionClient
from rclpy.node import Node
from nav2_msgs.action import NavigateToPose
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import String

class PlanExecutor(Node):
    def __init__(self):
        super().__init__('plan_executor')
        self.navigation_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

    def execute_plan(self, plan: List[Dict[str, Any]]) -> bool:
        """Execute the LLM-generated plan step by step."""
        success = True

        for task in plan:
            task_success = self.execute_task(task)
            if not task_success:
                self.get_logger().warn(f"Task failed: {task}")
                success = False
                break

        return success

    def execute_task(self, task: Dict[str, Any]) -> bool:
        """Execute a single task from the plan."""
        action = task["action"]
        params = task["parameters"]

        if action == "navigate_to":
            return self.execute_navigation(params)
        elif action == "grasp_object":
            return self.execute_grasp(params)
        elif action == "transport_object":
            return self.execute_transport(params)
        elif action == "place_object":
            return self.execute_place(params)
        else:
            self.get_logger().warn(f"Unknown action: {action}")
            return False

    def execute_navigation(self, params: Dict[str, Any]) -> bool:
        """Execute navigation task."""
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.header.frame_id = 'map'
        goal_msg.pose.pose.position.x = params.get('x', 0.0)
        goal_msg.pose.pose.position.y = params.get('y', 0.0)
        goal_msg.pose.pose.orientation.z = params.get('theta', 0.0)

        self.navigation_client.wait_for_server()
        future = self.navigation_client.send_goal_async(goal_msg)

        # Wait for result with timeout
        rclpy.spin_until_future_complete(self, future)
        return future.result().status == 2  # GoalStatus.STATUS_SUCCEEDED
```

## Advanced Planning Techniques

### Hierarchical Task Networks (HTN)

LLMs can generate hierarchical plans that break complex tasks into subtasks:

```python
class HTNPlanner(LLMPlanner):
    def generate_hierarchical_plan(self, goal: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate a hierarchical task network for complex goals.

        Returns a tree structure of tasks and subtasks.
        """
        htn_prompt = f"""
        Generate a hierarchical task network for: {goal}
        Context: {context}

        Structure the response as:
        {{
          "root_task": "task_name",
          "subtasks": [
            {{
              "task": "subtask_name",
              "dependencies": ["other_task_id"],
              "subtasks": [...],  # Recursive structure
              "primitive": boolean  # Whether this is a primitive action
            }}
          ]
        }}
        """

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": htn_prompt}],
            temperature=0.1,
            response_format={"type": "json_object"}
        )

        import json
        return json.loads(response.choices[0].message.content)
```

### Plan Refinement and Adaptation

LLMs can refine plans based on execution feedback and environmental changes:

```python
def refine_plan(self, original_plan: List[Dict], feedback: Dict[str, Any]) -> List[Dict]:
    """
    Refine the plan based on execution feedback and environmental changes.

    Args:
        original_plan: The original plan that needs refinement
        feedback: Information about what went wrong or changed
    """
    refinement_prompt = f"""
    Refine this robot action plan based on the following feedback:

    Original Plan: {original_plan}
    Feedback: {feedback}

    Consider:
    1. What failed in the original plan
    2. How the environment has changed
    3. Alternative approaches to achieve the goal
    4. How to prevent similar failures

    Return the refined plan with the same structure as the original.
    """

    response = self.client.chat.completions.create(
        model=self.model,
        messages=[{"role": "user", "content": refinement_prompt}],
        temperature=0.3,
        response_format={"type": "json_object"}
    )

    import json
    return json.loads(response.choices[0].message.content)["refined_plan"]
```

## Safety and Error Handling

LLM-based planning must incorporate safety considerations:

```python
class SafeLLMPlanner(LLMPlanner):
    def __init__(self, model="gpt-3.5-turbo"):
        super().__init__(model)
        self.safety_constraints = [
            "avoid collisions with humans",
            "don't enter restricted areas",
            "maintain safe distances from obstacles",
            "respect robot physical limitations"
        ]

    def generate_safe_plan(self, goal: str, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate a plan that adheres to safety constraints."""
        safety_prompt = f"""
        Generate a robot action plan for: {goal}
        Context: {context}
        Safety Constraints: {self.safety_constraints}

        Ensure the plan:
        1. Achieves the goal
        2. Respects all safety constraints
        3. Includes safety checks between critical actions
        4. Has fallback behaviors for potential failures

        Return the plan as a JSON array of tasks.
        """

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": safety_prompt}],
            temperature=0.1,
            response_format={"type": "json_object"}
        )

        import json
        return json.loads(response.choices[0].message.content)
```

## Integration with Perception Systems

LLM planning should be informed by real-time perception data:

```python
class PerceptionAwarePlanner(LLMPlanner):
    def __init__(self, model="gpt-3.5-turbo"):
        super().__init__(model)
        self.perception_client = None  # Initialize with ROS 2 perception services

    def get_realtime_context(self) -> Dict[str, Any]:
        """Get real-time perception data to inform planning."""
        # This would interface with perception ROS 2 nodes
        # For example: object detection, scene understanding, etc.
        return {
            "detected_objects": self.get_detected_objects(),
            "obstacle_map": self.get_obstacle_map(),
            "human_positions": self.get_human_positions(),
            "graspable_objects": self.get_graspable_objects()
        }

    def plan_with_perception(self, goal: str) -> List[Dict[str, Any]]:
        """Generate plan using real-time perception data."""
        context = self.get_realtime_context()
        return self.decompose_goal(goal, context)
```

## Performance Considerations

### Caching and Optimization

```python
from functools import lru_cache
import hashlib

class OptimizedLLMPlanner(LLMPlanner):
    def __init__(self, model="gpt-3.5-turbo"):
        super().__init__(model)
        self.plan_cache = {}

    @lru_cache(maxsize=128)
    def cached_plan_generation(self, goal_hash: str, context_hash: str) -> str:
        """Cache plan generation for similar goals and contexts."""
        # Implementation would call the LLM with caching
        pass

    def get_plan(self, goal: str, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Get plan with caching optimization."""
        goal_hash = hashlib.md5(goal.encode()).hexdigest()
        context_hash = hashlib.md5(str(sorted(context.items())).encode()).hexdigest()

        cache_key = f"{goal_hash}:{context_hash}"
        if cache_key in self.plan_cache:
            return self.plan_cache[cache_key]

        plan = self.decompose_goal(goal, context)
        self.plan_cache[cache_key] = plan
        return plan
```

In the next section, we'll explore how to integrate these components into a complete end-to-end VLA pipeline for autonomous humanoid robots.