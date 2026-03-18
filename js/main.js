const addBtn = document.getElementById("addBtn");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const nameError = document.getElementById("nameError");
const phoneError = document.getElementById("phoneError");
const loading = document.getElementById("loading");
const contactList = document.getElementById("contactList");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const noData = document.getElementById('noData');

let contactData = [];
let isEdit = false;

function validateForm(){
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    
    // Clear previous error
    nameError.innerText = "";
    phoneError.innerText = "";

    // Name validation
    if (!name) {
        nameError.classList.remove("d-none");
        nameError.textContent = "Name is required";
        return false;
    }

    if (!/^[a-zA-Z\s]{2,}$/.test(name)) {
        nameError.classList.remove("d-none");
        nameError.textContent = "Name should contain only letters (min 2 characters)";
        return false;
    }

    // Phone validation
    if (!phone) {
        phoneError.classList.remove("d-none");
        phoneError.textContent = "Phone number is required";
        return false;
    }

    if (!/^\d{10}$/.test(phone)) {
        phoneError.classList.remove("d-none");
        phoneError.innerText = "Phone number must be exactly 10 digits";
        return false;
    }

    return true;
}

addBtn.addEventListener("click", (e) => {
    e.preventDefault();
    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    phoneError.classList.add("d-none");
    nameError.classList.add("d-none");
    // checks validation
    if(validateForm()){
        addContact(name, phone);
    }
    else{
        console.log('Form is invalid');
    }
});

async function fetchAllContacts(){  
    searchInput.value = "";  
    const contacts = await fetch('https://69ba81c2b3dcf7e0b4bd2e74.mockapi.io/api/v1/contacts');
    const data = await contacts.json();
    console.log(data);
    contactData = data;
    generateContactCard(data);   
}

async function addContact(name,phoneNumber){
    try {
        const contacts = await fetch('https://69ba81c2b3dcf7e0b4bd2e74.mockapi.io/api/v1/contacts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({name,phoneNumber}),
        });
        const data = await contacts.json();
        console.log(data);
        fetchAllContacts();
        const modalElement = document.getElementById('contactModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        modal.hide();

        // reset form
        nameInput.value = "";
        phoneInput.value = "";
        
    } catch (error) {
        console.error(error);
    }
    
}

function generateContactCard(contactItems){
    loading.classList.remove("d-none");
    contactList.classList.add("d-none");
    contactList.innerHTML = "";
    contactItems.forEach(contact => {
        contactList.innerHTML += `
            <div class="phone-details d-flex justify-content-between align-items-center">
                <div class="phone-user-data d-flex flex-column gap-2">
                    <div class="name d-flex align-items-center gap-2">
                        <i class="fa-solid fa-user"></i>
                        <span>${contact.name}</span>
                    </div>
                    <div class="number d-flex align-items-center gap-2">
                        <i class="fa-solid fa-phone-volume"></i>
                        <span>${contact.phoneNumber}</span>
                    </div>
                </div>
                <div class="phone-details-btn d-flex flex-column gap-2">
                    <button class="btn btn-primary edit-btn" onclick="editContact(${contact.id})">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn btn-danger delete-btn" onclick="deleteContact(${contact.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    setTimeout(() => {
        contactList.classList.remove("d-none");
        loading.classList.add("d-none");
    }, 1000);
}

function editContact(id){
    addBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
    const contact = contactData.filter(contact => contact.id === String(id));

    nameInput.value = contact[0].name;
    phoneInput.value = contact[0].phoneNumber;

    updateBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        if(validateForm()){
            updateContact(id);
        }
        else{
            console.log('Form is invalid');
        }
    });
    const modalElement = document.getElementById('contactModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();
    isEdit = true;
    
}


async function updateContact(id){
    try {
        const name = nameInput.value.trim();
        const phoneNumber = phoneInput.value.trim();
        const contacts = await fetch(`https://69ba81c2b3dcf7e0b4bd2e74.mockapi.io/api/v1/contacts/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({name,phoneNumber}),
        });
        const data = await contacts.json();
        console.log(data);
        fetchAllContacts();
        const modalElement = document.getElementById('contactModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        nameInput.value = "";
        phoneInput.value = "";
        modal.hide();
        setTimeout(() => {
            addBtn.classList.remove("d-none");
            updateBtn.classList.add("d-none");
        }, 1000);
    } catch (error) {
        console.error(error);
    }
}

async function deleteContact(id){
    try {
        const contacts = await fetch(`https://69ba81c2b3dcf7e0b4bd2e74.mockapi.io/api/v1/contacts/${id}`, {
            method: 'DELETE',
        });
        const data = await contacts.json();
        console.log(data);
        fetchAllContacts();
    } catch (error) {
        console.error(error);
    }
}

fetchAllContacts();

// Search functionality
searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const query = searchInput.value.trim().toLowerCase();
    if( query){
        filterContacts(query);
    }
    else{
        fetchAllContacts();
    }
});

async function filterContacts(query){
   try {
    const filteredContacts = await fetch(`https://69ba81c2b3dcf7e0b4bd2e74.mockapi.io/api/v1/contacts?search=${query}`);
    if( filteredContacts.status == 404){
        console.log('No contacts found');
        noData.classList.remove('d-none');
        contactList.classList.add('d-none');
        return;
    }
    else{
        noData.classList.add('d-none');
        contactList.classList.remove('d-none');
        const data = await filteredContacts.json();
        console.log(data);
        generateContactCard(data); 
    }
   } catch (error) {
    console.error(error);
    noData.classList.remove('d-none');
    contactList.classList.add('d-none');
   }
}

// Reset functionality
resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    fetchAllContacts();
});
