import express, { Request, Response } from 'express';
import { exec } from 'child_process';
import path from 'path';

const app = express();
const port = 3001; // Port for the MCP server

app.use(express.json());

interface FoundryCommandRequest {
    command: 'anvil' | 'forge' | 'cast';
    args: string[];
}

interface CommandResponse {
    success: boolean;
    output?: string;
    error?: string;
}

app.post('/run', (req: Request, res: Response) => {
    const { command, args } = req.body as FoundryCommandRequest;

    if (!['anvil', 'forge', 'cast'].includes(command)) {
        return res.status(400).json({ success: false, error: 'Invalid command' });
    }

    const commandString = `${command} ${args.join(' ')}`;

    const foundryPath = path.join(process.env.USERPROFILE || '', '.foundry', 'bin');

    // Set a higher maxBuffer if you expect large outputs
    const execOptions = {
        cwd: 'c:\\PROYS BLOCKCHAIN\\PFM\\supply-chain-tracker\\sc', // Execute in the smart contract directory
        maxBuffer: 1024 * 5000, // 5MB buffer
        env: {
            ...process.env,
            PATH: `${process.env.PATH};${foundryPath}`
        }
    };

    exec(commandString, execOptions, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            const response: CommandResponse = {
                success: false,
                error: stderr || error.message,
                output: stdout,
            };
            return res.status(500).json(response);
        }
        
        const response: CommandResponse = {
            success: true,
            output: stdout,
        };
        
        if (stderr) {
            console.warn(`Command stderr: ${stderr}`);
            // For many CLI tools, stderr is used for progress or warnings, not just errors.
            // We'll append it to the main output.
            response.output += `\n--- STDERR ---\n${stderr}`;
        }

        res.json(response);
    });
});

app.listen(port, () => {
    console.log(`MCP Foundry Server listening on http://localhost:${port}`);
});
