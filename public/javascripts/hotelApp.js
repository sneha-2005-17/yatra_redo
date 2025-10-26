var hotelApp = angular.module('hotelApp', []);

hotelApp.controller('HotelController', ['$scope', '$http', function($scope, $http) {
    // Initialize scope variables
    $scope.rooms = [];
    $scope.booking = {
        destination: '',
        checkIn: new Date(),
        checkOut: new Date(new Date().setDate(new Date().getDate() + 1)),
        guests: 2
    };

    // Initial load of rooms
    $http.get('/api/rooms').then(function(response) {
        $scope.rooms = response.data;
    }, function(error) {
        console.error('Error fetching rooms:', error);
        showNotification('Error loading rooms. Please try again later.', 'error');
    });

    // Search hotels function
    $scope.searchHotels = function() {
        $http.get('/api/hotels', {
            params: {
                destination: $scope.booking.destination,
                checkIn: $scope.booking.checkIn.toISOString(),
                checkOut: $scope.booking.checkOut.toISOString(),
                guests: $scope.booking.guests
            }
        }).then(function(response) {
            $scope.rooms = response.data;
            showNotification(`Found ${response.data.length} available rooms`, 'info');
        }, function(error) {
            console.error('Error searching hotels:', error);
            showNotification('Error searching hotels. Please try again.', 'error');
        });
    };

    // Book hotel function
    $scope.bookHotel = function(room) {
        const nights = Math.ceil(
            ($scope.booking.checkOut - $scope.booking.checkIn) / (1000 * 60 * 60 * 24)
        );

        $http.post('/api/book', {
            type: room.type,
            nights: nights
        }).then(function(response) {
            if (response.data.success) {
                room.available--;  // Update available rooms locally
                showBookingConfirmation(room, nights, response.data.total);
            } else {
                showNotification('Booking failed: ' + response.data.msg, 'error');
            }
        }, function(error) {
            console.error('Error booking room:', error);
            showNotification('Error booking room. Please try again.', 'error');
        });
    };

    function showBookingConfirmation(room, nights, total) {
        // Update modal content
        document.getElementById('hotelBookingDetails').textContent = room.type;
        document.getElementById('hotelBookingDates').textContent = 
            `Check-in: ${$scope.booking.checkIn.toLocaleDateString()} | ` +
            `Check-out: ${$scope.booking.checkOut.toLocaleDateString()} (${nights} nights)`;
        document.getElementById('hotelBookingGuests').textContent = 
            `Guests: ${$scope.booking.guests} adults`;
        document.getElementById('hotelBookingAmount').textContent = 
            `Total Amount: ₹${total} (₹${room.price} × ${nights} nights)`;

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('hotelBookingModal'));
        modal.show();

        showNotification(`Booking confirmed for ${room.type}! Check your email for details.`, 'success');
    }
}]);

// Utility function for notifications
function showNotification(message, type) {
    // You can implement this using your preferred notification library
    alert(message);
}