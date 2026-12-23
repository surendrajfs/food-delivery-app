
package com.fooddelivery.food_delivery_api.dto;

import java.time.LocalDateTime;

public class DeliveryLocationResponse {

    private String partnerName;
    private Double latitude;
    private Double longitude;
    private LocalDateTime locationUpdatedAt;

    public DeliveryLocationResponse(
            String partnerName,
            Double latitude,
            Double longitude,
            LocalDateTime locationUpdatedAt) {

        this.partnerName = partnerName;
        this.latitude = latitude;
        this.longitude = longitude;
        this.locationUpdatedAt = locationUpdatedAt;
    }

    public String getPartnerName() {
        return partnerName;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public LocalDateTime getLocationUpdatedAt() {
        return locationUpdatedAt;
    }
}
