import React from 'react'

function Admin() {
  return (
    
    <div>
        
        <div className={Styles.dev1}>VIP CARS</div>
        <span className={Styles.dev2}>Inventory</span>
        <nav>
            <a href="">Dashboard</a>
            <a href="">Vehicle Inventory</a>
            <a href="">Add Vehicle</a>
        </nav>
        <span>Customer Requests</span>
        <nav>
            <a href="">Customer Enquiries</a>
            <a href="">Sell & Exchange</a>
            <a href="">Test Drives</a>
            <a href="">Textimonials</a>
        </nav>
        <span>Administration</span>
        <nav>
            <a href="">Staff & Permission</a>
            <a href="">Reports</a>
            <a href="">Settings</a>
        </nav>
        <span>Sidn in</span>
    </div>
  )
}

export default Admin