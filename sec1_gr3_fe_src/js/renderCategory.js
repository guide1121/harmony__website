async function callCategory(url) {
        let data;
        let response = await fetch(url, {
            method: "GET"
        })
        data = await response.json()
        return data;
    }

    function renderCategory(categories) {
        const grid = document.getElementById("categoryGrid");
        grid.innerHTML = "";

        categories.forEach(category => {
            const card = document.createElement("div");
            card.className = "category-card";
            card.innerHTML = `
        <img src="/asset_home/categories/${category.id}.png" alt="${category.name}" />
        <h3>${category.name}</h3>
      `;
            card.addEventListener("click", () => {
                window.location.href = `category?id=${category.id}`;
            });
            grid.appendChild(card);
        });
    }


    async function main() {
        let Category = await callProducts("http://localhost:8080/category");
        console.log(Category)
        renderCategory(Category)
    }

    main()