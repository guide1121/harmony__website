async function callProducts(url) {
        let data;
        let response = await fetch(url, {
            method: "GET"
        })
        data = await response.json()
        return data;
    }

    function renderProducts(products) {
        const grid = document.getElementById("productGrid");
        grid.innerHTML = "";

        products.forEach(product => {
            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
        <img src="${product.images}" alt="${product.product_name}" />
        <h3>${product.product_name}</h3>
        <div class="price">${parseInt(product.price)} Baht</div>
      `;
            card.addEventListener("click", () => {
                window.location.href = `products/product?id=${product.product_id}`;
            });
            grid.appendChild(card);
        });
    }


    async function main() {
        let Products = await callProducts("http://localhost:8080/products");
        console.log(Products)
        renderProducts(Products)
    }

    main()