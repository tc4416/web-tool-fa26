"use client";
import { useState } from "react";

export default function HomePage() {
  
  let[currentTool, setCurrentTool] = React.useState("draw");
  console.log('currentTool', currentTool)
  

    return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        height: "100vh",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "200px",
          border: "1px solid back",
        }}
      >
        <button onClick {()=>setCurrentTool("Paint")}>tool one</button>
        <button>tool two</button>
        <button>tool three</button>
      </div>
      <div
        style={{
          display: "flex",
          flexGrow: 1,
          background: "lightBlue",
          height: "100vh",
        }}
      >
{currentTool}      </div>
    </div>
  );
}
