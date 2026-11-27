\# PSP Management System



A full-stack Payment Service Provider (PSP) Management System built with React, Node.js, Express and MongoDB. The application provides account management, payment management and messaging functionality, with authentication and role-based access control.



\## Features



\- \*\*Authentication \& Authorization:\*\* JWT-based authentication and role-based access control.

\- \*\*Account Management:\*\* User profile and account information management.

\- \*\*Address Management:\*\* Address management functionality.

\- \*\*Payment Management:\*\* Payment-related functionality.

\- \*\*Messaging System:\*\* Client-to-admin messaging, inbox and conversation management.

\- \*\*Admin Dashboard:\*\* Administrative messaging and protected admin functionality.

\- \*\*User Presence:\*\* Presence tracking functionality.



\## Technology Stack



\### Frontend

\- React 19

\- Vite

\- React Router

\- Bootstrap 5

\- JavaScript



\### Backend

\- Node.js

\- Express.js 5

\- MongoDB

\- Mongoose

\- JSON Web Tokens (JWT)

\- bcryptjs

\- Express Rate Limit

\- dotenv



\## Project Structure



```text

psp-management-system/

│

├── client/

│   ├── public/

│   ├── src/

│   │   ├── assets/

│   │   ├── components/

│   │   │   └── messaging/

│   │   ├── hooks/

│   │   ├── pages/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   └── index.css

│   ├── package.json

│   └── vite.config.js

│

├── server/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   ├── scripts/

│   ├── server.js

│   └── package.json

│

├── .gitignore

└── README.md

```



\## Getting Started



\### Prerequisites



Make sure you have installed:



\- Node.js

\- npm

\- MongoDB (local installation or MongoDB Atlas account)

\- Git



\### 1. Clone the repository



```bash

git clone https://github.com/RaHeem17-cyber/psp-management-system.git

```



Navigate into the project:



```bash

cd psp-management-system

```



\### 2. Set up the backend



Navigate into the server directory:



```bash

cd server

```



Install dependencies:



```bash

npm install

```



Create a `.env` file inside the `server` directory:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secure\_jwt\_secret



ADMIN\_NAME=Your Admin Name

ADMIN\_EMAIL=admin@example.com

ADMIN\_PASSWORD=your\_secure\_admin\_password

```



Replace the example values with your actual configuration. Never commit your `.env` file.



Start the backend development server:



```bash

npm run dev

```



The backend runs at:



`http://localhost:5000`



\### 3. Set up the frontend



Open another terminal and navigate to the client directory:



```bash

cd psp-management-system/client

```



Install dependencies:



```bash

npm install

```



Create a `.env` file inside the `client` directory:



```env

VITE\_API\_URL=http://localhost:5000/api

```



Start the frontend development server:



```bash

npm run dev

```



The frontend runs at:



`http://localhost:5173`



\## Environment Variables



\### Backend



| Variable | Description |

|---|---|

| `PORT` | Backend server port |

| `MONGO\_URI` | MongoDB connection string |

| `JWT\_SECRET` | Secret used for JWT authentication |

| `ADMIN\_NAME` | Initial administrator name |

| `ADMIN\_EMAIL` | Initial administrator email |

| `ADMIN\_PASSWORD` | Initial administrator password |



\### Frontend



| Variable | Description |

|---|---|

| `VITE\_API\_URL` | Backend API base URL |



\*\*Security Note:\*\* Never expose backend secrets, database credentials or administrator passwords in frontend code or public repositories.



\## Available Scripts



\### Client



| Command | Description |

|---|---|

| `npm run dev` | Start Vite development server |

| `npm run build` | Build frontend for production |

| `npm run lint` | Run ESLint |

| `npm run preview` | Preview production build |



\### Server



| Command | Description |

|---|---|

| `npm run dev` | Start backend with Nodemon |

| `npm start` | Start backend using the configured start script |



\## API Routes



The backend currently exposes the following API route groups:



| Endpoint | Description |

|---|---|

| `/api/auth` | Authentication |

| `/api/profile` | Profile management |

| `/api/addresses` | Address management |

| `/api/payments` | Payment management |

| `/api/messages` | Messaging functionality |



\## Screenshots



Screenshots of the application will be added here.



<!-- Add screenshots of the dashboard, payments, account page and messaging interface. -->



\## Future Improvements



\- Expand payment processing functionality.

\- Improve system testing and validation.

\- Enhance administrative tools.

\- Improve deployment and production configuration.



\## Author



\*\*Abdul-Raheem (Raheem)\*\*



GitHub: \[RaHeem17-cyber](https://github.com/RaHeem17-cyber)



\---



\*Developed as a full-stack software engineering project.\*

