Pour le backend (Docker requis):

```bash
cd backend
composer install
make local
symfony console d:s:u -f
symfony console app:setup-admin
php bin/console lexik:jwt:generate-keypair
```

Pour le frontend (Node.js requis):

```bash
npm install
npm run dev
```

Pour le desktop (Node.js requis):

```bash
npm install
npm start
```

L'email de connexion est admin@admin.com et le mot de passe est 00000000.

