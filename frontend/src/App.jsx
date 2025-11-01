import React from "react";
import Routes from "./Routes";
import { LessonProgressProvider } from "./context/LessonProgressContext";

function App() {
  return (
    <LessonProgressProvider>
      <Routes />
    </LessonProgressProvider>
  );
}

export default App;
