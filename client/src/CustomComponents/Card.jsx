import React from "react";
import "./Css/CustomCard.css"; 

export default function CustomCard({ name, description, id, cardIndex, imageUrl }) {
  return (
    <div className="custom-card">
      <div className="custom-card-index">
        {cardIndex}
      </div>
      <div className="custom-card-image-container">
        <img
          src={imageUrl || "/Images/BackCard.png"}
          alt={name}
          className="custom-card-image"
        />
      </div>
      <div className="custom-card-bottom">
        <div className="custom-card-name">{name}</div>
        <div className="custom-card-description">{description}</div>
      </div>
    </div>
  );
}