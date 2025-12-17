import { Sequelize } from 'sequelize';

const passwords = [
    'postgres',
    '1234',
    'admin',
    'root',
    'password',
    '12345',
    '2580',
    ''
];

async function checkPassword(password) {
    const sequelize = new Sequelize('postgres', 'postgres', password, {
        host: 'localhost',
        dialect: 'postgres',
        logging: false,
    });

    try {
        await sequelize.authenticate();
        console.log(`SUCCESS: Password found! It is: "${password}"`);
        return true;
    } catch (error) {
        return false;
    } finally {
        await sequelize.close();
    }
}

async function findPassword() {
    console.log('Trying common passwords for user "postgres"...');

    for (const password of passwords) {
        process.stdout.write(`Trying "${password}"... `);
        const success = await checkPassword(password);
        if (success) {
            process.exit(0);
        } else {
            console.log('Failed.');
        }
    }

    console.log('FAILURE: None of the common passwords worked.');
    process.exit(1);
}

findPassword();
