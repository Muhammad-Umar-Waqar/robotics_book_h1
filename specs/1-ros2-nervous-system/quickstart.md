# Quickstart: ROS 2 as the Robotic Nervous System

## Getting Started

This guide will help you set up and run the Docusaurus-based educational book about ROS 2 for humanoid robotics.

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager
- Git

### Installation

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**:
   ```bash
   npm start
   # or
   yarn start
   ```
   This command starts a local development server and opens the application in your browser at `http://localhost:3000`.

### Project Structure

The main content files are organized as follows:
```
docs/
├── module-1/                    # Module 1: The Robotic Nervous System
│   ├── index.md                # Module 1 landing page
│   ├── chapter-1-fundamentals/ # ROS 2 Architecture Fundamentals
│   ├── chapter-2-python-agents/ # Python Agents to Robot Control
│   └── chapter-3-urdf-modeling/ # Humanoid Robot Modeling with URDF
```

### Adding Content

To add new content:

1. Create a new Markdown file in the appropriate directory
2. Add the content using the following frontmatter template:
   ```markdown
   ---
   title: Your Page Title
   description: Brief description of the page content
   tags: [tag1, tag2]
   difficulty: beginner
   estimatedReadingTime: 5
   ---

   # Your Page Title

   Your content goes here...
   ```

3. Update the `sidebars.js` file to add the new page to the navigation.

### Building for Production

To build the static site for deployment:

```bash
npm run build
# or
yarn build
```

This command generates a `build` directory with the static files ready for deployment.

### Deployment to GitHub Pages

The site is configured for GitHub Pages deployment. After building, you can deploy manually or set up GitHub Actions for automatic deployment on pushes to the main branch.

### Local Development Tips

- Use `npm start` or `yarn start` to start the development server with live reload
- Edit Markdown files and see changes reflected immediately in the browser
- The development server includes hot reloading, so changes are visible without refreshing
- Use the search function to find content across the book
- Navigation sidebar is automatically generated based on the content structure